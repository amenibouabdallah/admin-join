// prisma/seed.js
// Usage:
// 1) install deps: pnpm add @prisma/client bcrypt jsonwebtoken dotenv
// 2) run: npx prisma generate
// 3) run: node prisma/seed.js

const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
require('dotenv').config()

const prisma = new PrismaClient()

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@local.test'
  let adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    adminPassword = crypto.randomBytes(6).toString('base64')
  }

  const hashed = await bcrypt.hash(adminPassword, 10)

  // Upsert admin
  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { password: hashed },
    create: {
      email: adminEmail,
      password: hashed,
      role: 'admin',
      isVerified: true,
    },
  })

  const jwtSecret = process.env.JWT_SECRET || ''
  let token = null
  if (jwtSecret) {
    token = jwt.sign({ id: admin.id, email: admin.email, role: admin.role }, jwtSecret, {
      expiresIn: '30d',
    })
  }

  console.log('Admin seeded:')
  console.log('  email:', admin.email)
  console.log('  password (plain):', adminPassword)
  if (token) console.log('  jwt:', token)
  else console.log('  JWT_SECRET not set; no token generated')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
