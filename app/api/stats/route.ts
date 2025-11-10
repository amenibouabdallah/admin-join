import { NextResponse } from 'next/server'

// Use MongoDB directly since Prisma is having import issues
const { MongoClient } = require('mongodb')

export async function GET() {
  try {
    const MONGO_URI = process.env.MONGO_URI || ""
    const client = new MongoClient(MONGO_URI)
    await client.connect()
    
    const db = client.db("jetdb")
    const collection = db.collection("freelancers")

    const freelancers = await collection.find({}, {
      projection: {
        juniorEnterpriseName: 1,
        TJM: 1,
        currency: 1,
        profileType: 1,
        yearsOfExperience: 1,
        isJuniorEnterprise: 1
      }
    }).toArray()

    await client.close()

    // Group by junior enterprise name
    const stats: any = {}
    
    freelancers.forEach((freelancer: any) => {
      const jeName = freelancer.juniorEnterpriseName || 'Others'
      
      if (!stats[jeName]) {
        stats[jeName] = {
          name: jeName,
          count: 0,
          totalTJM: 0,
          avgTJM: 0,
          profileTypes: {},
          experienceLevels: {},
          currencies: {}
        }
      }

      stats[jeName].count += 1

      if (freelancer.TJM) {
        stats[jeName].totalTJM += freelancer.TJM
      }

      // Count profile types
      if (freelancer.profileType) {
        stats[jeName].profileTypes[freelancer.profileType] = 
          (stats[jeName].profileTypes[freelancer.profileType] || 0) + 1
      }

      // Count experience levels
      if (freelancer.yearsOfExperience) {
        stats[jeName].experienceLevels[freelancer.yearsOfExperience] = 
          (stats[jeName].experienceLevels[freelancer.yearsOfExperience] || 0) + 1
      }

      // Count currencies
      if (freelancer.currency) {
        stats[jeName].currencies[freelancer.currency] = 
          (stats[jeName].currencies[freelancer.currency] || 0) + 1
      }
    })

    // Calculate averages
    Object.values(stats).forEach((stat: any) => {
      if (stat.count > 0 && stat.totalTJM > 0) {
        stat.avgTJM = Math.round(stat.totalTJM / stat.count)
      }
    })

    // Convert to array and sort by count
    const statsArray = Object.values(stats).sort((a: any, b: any) => b.count - a.count)

    // Overall stats
    const totalFreelancers = freelancers.length
    const juniorEnterpriseCount = Object.keys(stats).length
    const othersCount = stats['Others']?.count || 0
    const jeFreelancers = totalFreelancers - othersCount

    return NextResponse.json({
      stats: statsArray,
      summary: {
        totalFreelancers,
        juniorEnterpriseCount: juniorEnterpriseCount - (othersCount > 0 ? 1 : 0),
        jeFreelancers,
        othersCount
      }
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}