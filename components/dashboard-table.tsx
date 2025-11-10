"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, CheckCircle, UserCheck } from "lucide-react"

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
  cvUrl?: string
  createdAt: string
  processed?: boolean
}

export default function DashboardTable({
  submissions,
  onRefresh,
}: {
  submissions: Submission[]
  onRefresh: () => void
}) {
  const [creatingAccount, setCreatingAccount] = useState<string | null>(null)
  const [existingEmails, setExistingEmails] = useState<Set<string>>(new Set())
  const [checkingEmails, setCheckingEmails] = useState(true)

  // Check which emails already exist in freelancers database
  useEffect(() => {
    const checkExistingEmails = async () => {
      setCheckingEmails(true)
      try {
        const emails = submissions.map(s => s.email).filter(Boolean)
        if (emails.length === 0) {
          setCheckingEmails(false)
          return
        }

        const response = await fetch("/api/check-emails", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emails }),
        })

        if (response.ok) {
          const { existingEmails: existing } = await response.json()
          setExistingEmails(new Set(existing))
        }
      } catch (error) {
        console.error("Error checking existing emails:", error)
      } finally {
        setCheckingEmails(false)
      }
    }

    checkExistingEmails()
  }, [submissions])

  const handleCreateAccount = async (submission: Submission) => {
    setCreatingAccount(submission.id)
    try {
      const response = await fetch("/api/create-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      })

      if (response.ok) {
        alert("Account created successfully!")
        // Add the email to existing emails set
        setExistingEmails(prev => new Set([...prev, submission.email]))
        onRefresh()
      } else {
        const errorData = await response.json()
        alert(errorData.message || "Failed to create account")
      }
    } catch (error) {
      console.error("Error creating account:", error)
      alert("Error creating account")
    } finally {
      setCreatingAccount(null)
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Name
              </th>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Email
              </th>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Phone
              </th>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Faculty
              </th>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Major
              </th>
              <th
                className="px-6 py-4 text-left font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Location
              </th>
              <th
                className="px-6 py-4 text-center font-semibold"
                style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission) => (
              <tr key={submission.id} className="border-b hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.firstName} {submission.lastName}
                </td>
                <td className="px-6 py-4" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.email}
                </td>
                <td className="px-6 py-4" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.phoneNumber}
                </td>
                <td className="px-6 py-4" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.facultyName}
                </td>
                <td className="px-6 py-4" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.major}
                </td>
                <td className="px-6 py-4" style={{ fontFamily: "var(--font-montserrat)" }}>
                  {submission.location}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    {submission.processed ? (
                      <span
                        className="flex items-center gap-1 text-green-700"
                        style={{ fontFamily: "var(--font-montserrat)" }}
                      >
                        <CheckCircle size={18} />
                        Processed
                      </span>
                    ) : existingEmails.has(submission.email) ? (
                      <span
                        className="flex items-center gap-1 text-blue-600"
                        style={{ fontFamily: "var(--font-montserrat)" }}
                      >
                        <UserCheck size={18} />
                        Already Exists
                      </span>
                    ) : (
                      <Button
                        onClick={() => handleCreateAccount(submission)}
                        disabled={creatingAccount === submission.id || checkingEmails}
                        className="flex items-center gap-2 text-white text-sm"
                        style={{ backgroundColor: "#991b1b" }}
                      >
                        <UserPlus size={18} />
                        <span style={{ fontFamily: "var(--font-montserrat)" }}>
                          {creatingAccount === submission.id ? "Creating..." : 
                           checkingEmails ? "Checking..." : "Create Account"}
                        </span>
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {submissions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500" style={{ fontFamily: "var(--font-montserrat)" }}>
            No submissions found
          </p>
        </div>
      )}
    </Card>
  )
}
