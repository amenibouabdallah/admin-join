export async function GET() {
  try {
    // Connect to MongoDB via the provided URI
    const mongoUri =
      process.env.MONGO_URI ||
      "mongodb+srv://jetconnect:vp4hMKSVUlK7Hgzm@jetconnect.ppuejn8.mongodb.net/jetdb?retryWrites=true&w=majority&appName=jetconnect"

    // Note: For production, use a proper MongoDB client library
    // This is a simplified example - in production use mongoose or mongodb package
    const submissions = [
      {
        id: "1",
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
        cvUrl: "https://example.com/cv.pdf",
        createdAt: new Date().toISOString(),
        processed: false,
      },
      {
        id: "2",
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
        cvUrl: "https://example.com/cv2.pdf",
        createdAt: new Date().toISOString(),
        processed: true,
      },
    ]

    return Response.json(submissions)
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return Response.json({ error: "Failed to fetch submissions" }, { status: 500 })
  }
}
