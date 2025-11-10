"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import DashboardTable from "@/components/dashboard-table"
import { Download, LogOut, BarChart3 } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const [submissions, setSubmissions] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("admin_token")
    if (!token) {
      router.push("/")
      return
    }

    fetchSubmissions()
  }, [router])

  const fetchSubmissions = async () => {
    try {
      const response = await fetch("/api/submissions")
      const data = await response.json()
      setSubmissions(data)
    } catch (error) {
      console.error("Error fetching submissions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("admin_token")
    router.push("/")
  }

  const handleExportExcel = async () => {
    setIsExporting(true)
    try {
      const response = await fetch("/api/export-excel")
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `submissions_${new Date().toISOString().split("T")[0]}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting Excel:", error)
    } finally {
      setIsExporting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p style={{ fontFamily: "var(--font-montserrat)" }}>Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2" style={{ fontFamily: "var(--font-montserrat)" }}>
              Manage JetConnect submissions
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2 bg-transparent">
            <LogOut size={20} />
            <span style={{ fontFamily: "var(--font-montserrat)" }}>Logout</span>
          </Button>
        </div>

        {/* Action Buttons */}
        <div className="mb-6 flex gap-4">
          <Button
            onClick={() => router.push('/stats')}
            variant="outline"
            className="flex items-center gap-2 border-red-800 text-red-800 hover:bg-red-50"
          >
            <BarChart3 size={20} />
            <span style={{ fontFamily: "var(--font-montserrat)" }}>
              View Statistics
            </span>
          </Button>
          <Button
            onClick={handleExportExcel}
            disabled={isExporting}
            className="flex items-center gap-2 text-white"
            style={{ backgroundColor: "#991b1b" }}
          >
            <Download size={20} />
            <span style={{ fontFamily: "var(--font-montserrat)" }}>
              {isExporting ? "Exporting..." : "Export to Excel"}
            </span>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-gray-600" style={{ fontFamily: "var(--font-montserrat)" }}>
              Total Submissions
            </p>
            <p className="text-3xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
              {submissions.length}
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-gray-600" style={{ fontFamily: "var(--font-montserrat)" }}>
              Pending Actions
            </p>
            <p className="text-3xl font-bold" style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}>
              {submissions.filter((s) => !s.processed).length}
            </p>
          </Card>
          <Card className="p-6">
            <p className="text-gray-600" style={{ fontFamily: "var(--font-montserrat)" }}>
              Last Updated
            </p>
            <p className="text-sm mt-2" style={{ fontFamily: "var(--font-montserrat)" }}>
              {new Date().toLocaleDateString()}
            </p>
          </Card>
        </div>

        {/* Table */}
        <DashboardTable submissions={submissions} onRefresh={fetchSubmissions} />
      </div>
    </div>
  )
}
