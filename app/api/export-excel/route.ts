export async function GET() {
  try {
    // Dynamic import for xlsx to avoid issues
    const XLSX = await import("xlsx")

    // Sample data - in production, fetch from MongoDB
    const submissions = [
      {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        phoneNumber: "+1234567890",
        facultyName: "Engineering",
        jeName: "JE001",
        gender: "Male",
        major: "Computer Science",
        grade: "A",
        location: "New York",
        createdAt: new Date().toISOString(),
      },
      {
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@example.com",
        phoneNumber: "+1234567891",
        facultyName: "Engineering",
        jeName: "JE002",
        gender: "Female",
        major: "Electrical Engineering",
        grade: "A",
        location: "Los Angeles",
        createdAt: new Date().toISOString(),
      },
    ]

    // Create workbook
    const ws = XLSX.utils.json_to_sheet(submissions)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Submissions")

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" })

    return new Response(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="submissions.xlsx"',
      },
    })
  } catch (error) {
    console.error("Error exporting Excel:", error)
    return Response.json({ error: "Failed to export Excel" }, { status: 500 })
  }
}
