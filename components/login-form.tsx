"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Simple demo authentication (replace with real auth)
    if (email === "admin@jetconnect.com" && password === "admin123") {
      localStorage.setItem("admin_token", "demo_token_" + Date.now())
      router.push("/dashboard")
    } else {
      setError("Invalid email or password")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white to-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <div className="p-8">
          <h1
            className="text-3xl font-bold text-center mb-2"
            style={{ color: "#991b1b", fontFamily: "var(--font-montserrat)" }}
          >
            JetConnect
          </h1>
          <p className="text-center text-gray-600 mb-8" style={{ fontFamily: "var(--font-montserrat)" }}>
            Admin Portal
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ fontFamily: "var(--font-montserrat)" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-800"
                placeholder="admin@jetconnect.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ fontFamily: "var(--font-montserrat)" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-800"
                placeholder="Enter password"
              />
            </div>

            {error && (
              <div
                className="text-red-800 text-sm p-3 bg-red-50 rounded-lg"
                style={{ fontFamily: "var(--font-montserrat)" }}
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 rounded-lg font-semibold text-white transition"
              style={{ backgroundColor: "#991b1b" }}
            >
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6" style={{ fontFamily: "var(--font-montserrat)" }}>
            Demo Credentials: admin@jetconnect.com / admin123
          </p>
        </div>
      </Card>
    </div>
  )
}
