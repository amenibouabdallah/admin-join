export async function GET() {
  try {
    // Dynamic import for xlsx to avoid issues
    const XLSX = await import("xlsx")

    // Fetch actual data from MongoDB
    const { MongoClient } = await import("mongodb")
    
    const DEFAULT_MONGO_URI =
      process.env.MONGO_URI ||
      "mongodb+srv://jetconnect:vp4hMKSVUlK7Hgzm@jetconnect.ppuejn8.mongodb.net/jetdb?retryWrites=true&w=majority&appName=jetconnect"

    const DEFAULT_DB_NAME = process.env.MONGO_DB_NAME || "jetdb"

    const client = new MongoClient(DEFAULT_MONGO_URI)
    await client.connect()
    
    const db = client.db(DEFAULT_DB_NAME)
    const collection = db.collection("JoinFormSubmission")

    const docs = await collection.find().sort({ createdAt: -1 }).toArray()

    // Normalize documents for Excel export
    const submissions = docs.map((d: any) => ({
      firstName: d.firstName ?? '',
      lastName: d.lastName ?? '',
      email: d.email ?? '',
      phoneNumber: d.phoneNumber ?? '',
      facultyName: d.facultyName ?? '',
      jeName: d.jeName ?? 'Others',
      gender: d.gender ?? '',
      major: d.major ?? '',
      grade: d.grade ?? '',
      location: d.location ?? '',
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : '',
      processed: !!d.processed ? 'Yes' : 'No',
    }))

    await client.close()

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
