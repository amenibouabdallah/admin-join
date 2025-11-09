export async function POST(request: Request) {
  try {
    const submission = await request.json()

    // In production, integrate with actual Jet Connect API
    // For now, simulate account creation
    const response = {
      success: true,
      message: "Account created successfully",
      accountId: `ACC_${Date.now()}`,
      email: submission.email,
      name: `${submission.firstName} ${submission.lastName}`,
    }

    return Response.json(response)
  } catch (error) {
    console.error("Error creating account:", error)
    return Response.json({ error: "Failed to create account" }, { status: 500 })
  }
}
