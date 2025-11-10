import { MongoClient } from "mongodb"

// Use a global caching strategy to avoid creating a new client on every request
declare global {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  var _mongoClient: any
}

const DEFAULT_MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://jetconnect:vp4hMKSVUlK7Hgzm@jetconnect.ppuejn8.mongodb.net/jetdb?retryWrites=true&w=majority&appName=jetconnect"

const DEFAULT_DB_NAME = process.env.MONGO_DB_NAME || "jetdb"

async function getMongoClient() {
  if (global._mongoClient && global._mongoClient.isConnected) {
    return global._mongoClient.client as MongoClient
  }

  const client = new MongoClient(DEFAULT_MONGO_URI)
  await client.connect()

  // store on global to reuse between invocations
  // minimize risk by storing a small wrapper
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(global as any)._mongoClient = { client, isConnected: true }
  return client
}

export async function GET() {
  try {
    const client = await getMongoClient()
    const db = client.db(DEFAULT_DB_NAME)
    const collection = db.collection("JoinFormSubmission")

    const docs = await collection.find().sort({ createdAt: -1 }).toArray()

    // Normalize documents for JSON serialization
    const results = docs.map((d: any) => {
      return {
        id: d._id?.toString?.() ?? d.id ?? null,
        firstName: d.firstName ?? null,
        lastName: d.lastName ?? null,
        email: d.email ?? null,
        phoneNumber: d.phoneNumber ?? null,
        facultyName: d.facultyName ?? null,
        jeName: d.jeName ?? null,
        gender: d.gender ?? null,
        major: d.major ?? null,
        grade: d.grade ?? null,
        location: d.location ?? null,
        cvUrl: d.cvUrl ?? null,
        createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : null,
        processed: !!d.processed,
        // preserve any other fields if needed
        ...(d._doc ?? {}),
      }
    })

    return Response.json(results)
  } catch (error) {
    console.error("Error fetching submissions from MongoDB:", error)
    return Response.json({ error: "Failed to fetch submissions" }, { status: 500 })
  }
}
