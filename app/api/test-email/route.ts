import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import path from 'path'
import fs from 'fs'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const host = process.env.EMAIL_HOST || process.env.SMTP_HOST
    const port = process.env.EMAIL_PORT || process.env.SMTP_PORT
    const user = process.env.EMAIL_USER || process.env.SMTP_USER
    const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS
    const from = process.env.FROM_EMAIL || 'no-reply@local.test'

    console.log('Testing email configuration:')
    console.log('Host:', host)
    console.log('Port:', port)
    console.log('User:', user)
    console.log('Pass length:', pass ? pass.length : 0)
    console.log('From:', from)

    if (!host || !port || !user || !pass) {
      return NextResponse.json({ 
        error: 'SMTP configuration incomplete',
        config: { host: !!host, port: !!port, user: !!user, pass: !!pass }
      }, { status: 500 })
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: false,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false
      }
    })

    // Test connection
    console.log('Testing SMTP connection...')
    await transporter.verify()
    console.log('SMTP connection verified successfully')

    // Send test email
    const info = await transporter.sendMail({
      from: `"Jet Connect Test" <${from}>`,
      to: email,
      subject: 'Test Email from Jet Connect',
      html: `
        <h2>Test Email</h2>
        <p>This is a test email to verify the SMTP configuration.</p>
        <p>Time: ${new Date().toISOString()}</p>
      `
    })

    console.log('Test email sent:', info.messageId)

    return NextResponse.json({
      success: true,
      messageId: info.messageId,
      response: info.response
    })
  } catch (error) {
    console.error('Email test failed:', error)
    return NextResponse.json({ 
      error: 'Email test failed', 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 })
  }
}