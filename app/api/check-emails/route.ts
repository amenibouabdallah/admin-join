import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { emails }: { emails: string[] } = await request.json()

    if (!Array.isArray(emails)) {
      return Response.json({ error: 'Invalid input: emails must be an array' }, { status: 400 })
    }

    // Query the database to find which emails already exist
    const existingFreelancers = await prisma.freelancer.findMany({
      where: {
        email: {
          in: emails
        }
      },
      select: {
        email: true
      }
    })

    // Extract just the email addresses
    const existingEmails = existingFreelancers.map((freelancer: any) => freelancer.email)

    return Response.json({ existingEmails })
  } catch (error) {
    console.error('Error checking emails:', error)
    return Response.json({ error: 'Failed to check emails' }, { status: 500 })
  }
}