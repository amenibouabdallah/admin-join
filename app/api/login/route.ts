import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// Use MongoDB directly
const { MongoClient } = require('mongodb')

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const MONGO_URI = process.env.MONGO_URI || ""
    const JWT_SECRET = process.env.JWT_SECRET || ""

    if (!MONGO_URI || !JWT_SECRET) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    const client = new MongoClient(MONGO_URI)
    await client.connect()
    
    const db = client.db("jetdb")
    const collection = db.collection("Admin")

    // Find admin by email
    const admin = await collection.findOne({ email })
    await client.close()

    if (!admin) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // Verify password
    const isValid = await bcrypt.compare(password, admin.password)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: admin._id.toString(), 
        email: admin.email, 
        role: admin.role 
      },
      JWT_SECRET,
      { expiresIn: '30d' }
    )

    return NextResponse.json({
      success: true,
      token,
      admin: {
        id: admin._id.toString(),
        email: admin.email,
        role: admin.role
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}