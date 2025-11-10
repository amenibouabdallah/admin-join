"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Users, Building2, GraduationCap, MapPin, UserCheck, UserX } from "lucide-react"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Submission {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  facultyName: string
  jeName: string
  gender: string
  major: string
  grade: string
  location: string
  createdAt: string
  processed: boolean
}

interface JEStats {
  name: string
  count: number
  percentage: number
  submissions: Submission[]
  genderBreakdown: { male: number; female: number; other: number }
  facultyBreakdown: Record<string, number>
  gradeBreakdown: Record<string, number>
  locationBreakdown: Record<string, number>
}

interface FreelancerJEStats {
  name: string
  count: number
  avgTJM: number
  totalTJM: number
  profileTypes: Record<string, number>
  experienceLevels: Record<string, number>
  currencies: Record<string, number>
}

interface FreelancerSummary {
  totalFreelancers: number
  juniorEnterpriseCount: number
  jeFreelancers: number
  othersCount: number
}

const COLORS = ['#991b1b', '#dc2626', '#ef4444', '#f87171', '#fca5a5', '#fecaca', '#fee2e2', '#fef2f2']

export default function StatsPage() {
  const router = useRouter()
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [jeStats, setJeStats] = useState<JEStats[]>([])
  const [freelancerStats, setFreelancerStats] = useState<FreelancerJEStats[]>([])
  const [freelancerSummary, setFreelancerSummary] = useState<FreelancerSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("admin_token")
    if (!token) {
      router.push("/")
      return
    }

    fetchData()
  }, [router])

  const fetchData = async () => {
    try {
      // Fetch submissions
      const submissionsResponse = await fetch("/api/submissions")
      const submissionsData = await submissionsResponse.json()
      setSubmissions(submissionsData)
      processSubmissionStats(submissionsData)

      // Fetch freelancer stats
      const freelancerResponse = await fetch("/api/stats")
      if (freelancerResponse.ok) {
        const freelancerData = await freelancerResponse.json()
        setFreelancerStats(freelancerData.stats)
        setFreelancerSummary(freelancerData.summary)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const processSubmissionStats = (data: Submission[]) => {
    const jeGroups: Record<string, Submission[]> = {}
    
    // Group submissions by JE name, use "Others" for empty/null JE names
    data.forEach(submission => {
      const jeName = submission.jeName && submission.jeName.trim() !== "" ? submission.jeName : "Others"
      if (!jeGroups[jeName]) {
        jeGroups[jeName] = []
      }
      jeGroups[jeName].push(submission)
    })

    const totalSubmissions = data.length
    const stats: JEStats[] = Object.entries(jeGroups).map(([jeName, submissions]) => {
      const count = submissions.length
      const percentage = totalSubmissions > 0 ? (count / totalSubmissions) * 100 : 0

      // Gender breakdown
      const genderBreakdown = submissions.reduce(
        (acc, sub) => {
          const gender = sub.gender?.toLowerCase() || 'other'
          if (gender === 'male') acc.male++
          else if (gender === 'female') acc.female++
          else acc.other++
          return acc
        },
        { male: 0, female: 0, other: 0 }
      )

      // Faculty breakdown
      const facultyBreakdown = submissions.reduce((acc, sub) => {
        const faculty = sub.facultyName || 'Unknown'
        acc[faculty] = (acc[faculty] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      // Grade breakdown
      const gradeBreakdown = submissions.reduce((acc, sub) => {
        const grade = sub.grade || 'Unknown'
        acc[grade] = (acc[grade] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      // Location breakdown
      const locationBreakdown = submissions.reduce((acc, sub) => {
        const location = sub.location || 'Unknown'
        acc[location] = (acc[location] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      return {
        name: jeName,
        count,
        percentage,
        submissions,
        genderBreakdown,
        facultyBreakdown,
        gradeBreakdown,
        locationBreakdown
      }
    })

    // Sort by count descending
    stats.sort((a, b) => b.count - a.count)
    setJeStats(stats)
  }

  const submissionsPieData = jeStats.map(je => ({
    name: je.name,
    value: je.count,
    percentage: je.percentage
  }))

  const submissionsBarData = jeStats.map(je => ({
    name: je.name.length > 10 ? je.name.substring(0, 10) + '...' : je.name,
    total: je.count,
    male: je.genderBreakdown.male,
    female: je.genderBreakdown.female,
    other: je.genderBreakdown.other
  }))

  const freelancerPieData = freelancerStats.map((stat, index) => ({
    name: stat.name,
    value: stat.count,
    color: COLORS[index % COLORS.length]
  }))

  const freelancerBarData = freelancerStats.map(stat => ({
    name: stat.name.length > 15 ? stat.name.substring(0, 12) + '...' : stat.name,
    count: stat.count,
    avgTJM: stat.avgTJM
  }))

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p style={{ fontFamily: "var(--font-montserrat)" }}>Loading statistics...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button 
            onClick={() => router.push('/dashboard')} 
            variant="outline" 
            className="flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            <span style={{ fontFamily: "var(--font-montserrat)" }}>Back to Dashboard</span>
          </Button>
          <div>
            <h1 className="text-4xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
              Statistics & Analytics
            </h1>
            <p className="text-gray-600 mt-2" style={{ fontFamily: "var(--font-montserrat)" }}>
              Comprehensive analytics for submissions and Interns
            </p>
          </div>
        </div>

        {/* Tabs for different views */}
        <Tabs defaultValue="submissions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="submissions">Submissions Analytics</TabsTrigger>
            <TabsTrigger value="freelancers">Interns Analytics</TabsTrigger>
          </TabsList>

          {/* Submissions Tab */}
          <TabsContent value="submissions" className="space-y-8">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <Users className="text-red-800" size={24} />
                  <div>
                    <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                      Total Submissions
                    </p>
                    <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                      {submissions.length}
                    </p>
                  </div>
                </div>
              </Card>
              
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <Building2 className="text-red-800" size={24} />
                  <div>
                    <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                      Junior Enterprises
                    </p>
                    <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                      {jeStats.length}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <GraduationCap className="text-red-800" size={24} />
                  <div>
                    <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                      Top JE
                    </p>
                    <p className="text-lg font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                      {jeStats[0]?.name || "N/A"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {jeStats[0]?.count || 0} submissions
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <MapPin className="text-red-800" size={24} />
                  <div>
                    <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                      Average per JE
                    </p>
                    <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                      {jeStats.length > 0 ? Math.round(submissions.length / jeStats.length) : 0}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Pie Chart */}
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                  Submissions by Junior Enterprise
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={submissionsPieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {submissionsPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Bar Chart */}
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                  Gender Distribution by JE
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={submissionsBarData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="male" stackId="a" fill="#991b1b" name="Male" />
                    <Bar dataKey="female" stackId="a" fill="#dc2626" name="Female" />
                    <Bar dataKey="other" stackId="a" fill="#ef4444" name="Other" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </TabsContent>

          {/* Freelancers Tab */}
          <TabsContent value="freelancers" className="space-y-8">
            {/* Freelancer Overview Cards */}
            {freelancerSummary && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="p-6">
                  <div className="flex items-center gap-3">
                    <Users className="text-red-800" size={24} />
                    <div>
                      <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                        Total Interns
                      </p>
                      <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                        {freelancerSummary.totalFreelancers}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3">
                    <Building2 className="text-red-800" size={24} />
                    <div>
                      <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                        Junior Enterprises
                      </p>
                      <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                        {freelancerSummary.juniorEnterpriseCount}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3">
                    <UserCheck className="text-green-600" size={24} />
                    <div>
                      <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                        JE Members
                      </p>
                      <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                        {freelancerSummary.jeFreelancers}
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-3">
                    <UserX className="text-orange-600" size={24} />
                    <div>
                      <p className="text-gray-600 text-sm" style={{ fontFamily: "var(--font-montserrat)" }}>
                        Others
                      </p>
                      <p className="text-2xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                        {freelancerSummary.othersCount}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Freelancer Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Freelancer Distribution Pie Chart */}
              <Card className="p-6">
                <h3 className="text-xl font-semibold mb-4" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                  Interns by Junior Enterprise
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={freelancerPieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {freelancerPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Average TJM Bar Chart */}
              
            </div>

            {/* Detailed Freelancer Stats */}
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                Detailed Interns Statistics by Junior Enterprise
              </h3>
              
              <div className="grid gap-6">
                {freelancerStats.map((stat, index) => {
                  const topProfileType = Object.entries(stat.profileTypes)
                    .sort(([,a], [,b]) => (b as number) - (a as number))[0]
                  const topExperience = Object.entries(stat.experienceLevels)
                    .sort(([,a], [,b]) => (b as number) - (a as number))[0]
                  const topCurrency = Object.entries(stat.currencies)
                    .sort(([,a], [,b]) => (b as number) - (a as number))[0]

                  return (
                    <Card key={stat.name} className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xl font-semibold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
                          {stat.name}
                        </h4>
                        <div className="text-right">
                          <p className="text-2xl font-bold" style={{ color: "#991b1b" }}>
                            {stat.count}
                          </p>
                          <p className="text-sm text-gray-500">
                            Interns
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                       

                        <div>
                          <h5 className="font-semibold text-gray-700 mb-2">Top Profile Type</h5>
                          <p className="text-sm">
                            {topProfileType ? `${topProfileType[0]} (${topProfileType[1]})` : 'N/A'}
                          </p>
                        </div>

                        <div>
                          <h5 className="font-semibold text-gray-700 mb-2">Top Experience Level</h5>
                          <p className="text-sm">
                            {topExperience ? `${topExperience[0]} (${topExperience[1]})` : 'N/A'}
                          </p>
                        </div>

                        
                      </div>
                    </Card>
                  )
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}