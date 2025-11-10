import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import crypto from 'crypto'
import path from 'path'
import fs from 'fs'
import dotenv from 'dotenv'

dotenv.config()

const prisma = new PrismaClient()

async function sendCredentialsEmail({ to, name, email, password }: { to: string, name: string, email: string, password: string }) {
  const host = process.env.EMAIL_HOST || process.env.SMTP_HOST
  const port = process.env.EMAIL_PORT || process.env.SMTP_PORT
  const user = process.env.EMAIL_USER || process.env.SMTP_USER
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS
  const from = process.env.FROM_EMAIL || 'no-reply@local.test'

  console.log('Email configuration check:')
  console.log('Host:', host ? 'Set' : 'Missing')
  console.log('Port:', port ? 'Set' : 'Missing')
  console.log('User:', user ? 'Set' : 'Missing')
  console.log('Pass:', pass ? 'Set (length: ' + (pass ? pass.length : 0) + ')' : 'Missing')
  console.log('From:', from)

  if (!host || !port || !user || !pass) {
    console.warn('SMTP configuration incomplete:', { host: !!host, port: !!port, user: !!user, pass: !!pass })
    return false
  }

  console.log('Attempting to send email to:', to)

  const transporter = nodemailer.createTransport({
    host,
    port: Number(port),
    secure: false, // true for 465, false for other ports
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false
    }
  })

  // Test the connection
  try {
    await transporter.verify()
    console.log('SMTP connection verified successfully')
  } catch (verifyError) {
    console.error('SMTP connection verification failed:', verifyError)
    return false
  }

  const logoPath = path.join(process.cwd(), 'public', 'logowhite.jpg')
  const attachments = []
  if (fs.existsSync(logoPath)) {
    attachments.push({ filename: 'logowhite.jpg', path: logoPath, cid: 'logo@jetunisie' })
  }

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Jet Connect</title>
        <style>
            body {
                margin: 0;
                padding: 0;
                font-family: 'Arial', sans-serif;
                background-color: #f8f9fa;
                color: #333333;
                line-height: 1.6;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
                background: white;
                padding: 40px 20px;
                text-align: center;
                color: #2596be;
            }
            .logo {
                max-width: 180px;
                height: auto;
                margin-bottom: 20px;
            }
            .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: bold;
                letter-spacing: 1px;

            }
            .content {
                padding: 40px 30px;
            }
            .welcome-message {
                font-size: 24px;
                color: #991b1b;
                margin-bottom: 20px;
                font-weight: bold;
            }
            .greeting {
                font-size: 18px;
                margin-bottom: 25px;
                color: #374151;
            }
            .credentials-box {
                background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
                border: 2px solid #991b1b;
                border-radius: 12px;
                padding: 25px;
                margin: 30px 0;
                text-align: center;
            }
            .credentials-title {
                color: #991b1b;
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 20px;
            }
            .credential-item {
                background: #ffffff;
                border: 1px solid #d1d5db;
                border-radius: 8px;
                padding: 15px;
                margin: 10px 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .credential-label {
                font-weight: bold;
                color: #374151;
            }
            .credential-value {
                color: #991b1b;
                font-family: 'Courier New', monospace;
                font-weight: bold;
                background: #f9fafb;
                padding: 5px 10px;
                border-radius: 4px;
                border: 1px solid #e5e7eb;
            }
            .login-button {
                display: inline-block;
                background: linear-gradient(135deg, #991b1b 0%, #dc2626 100%);
                color: #ffffff !important;
                text-decoration: none;
                padding: 15px 30px;
                border-radius: 8px;
                font-weight: bold;
                font-size: 16px;
                text-align: center;
                margin: 20px 0;
                transition: all 0.3s ease;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .login-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
            }
            .instructions {
                background: #f3f4f6;
                border-left: 4px solid #991b1b;
                padding: 20px;
                margin: 25px 0;
                border-radius: 0 8px 8px 0;
            }
            .instructions h3 {
                color: #991b1b;
                margin-top: 0;
                font-size: 18px;
            }
            .instructions ul {
                margin: 10px 0 0 0;
                padding-left: 20px;
            }
            .instructions li {
                margin-bottom: 8px;
                color: #374151;
            }
            .footer {
                background: #f9fafb;
                padding: 30px;
                text-align: center;
                border-top: 1px solid #e5e7eb;
            }
            .footer p {
                margin: 5px 0;
                color: #6b7280;
                font-size: 14px;
            }
            .security-note {
                background: #fff7ed;
                border: 1px solid #fed7aa;
                border-radius: 8px;
                padding: 15px;
                margin: 20px 0;
                color: #9a3412;
                font-size: 14px;
            }
            .security-note strong {
                color: #ea580c;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                ${attachments.length ? '<img src="cid:logo@jetunisie" alt="Jet Connect Logo" class="logo">' : ''}
            </div>
            
            <div class="content">
                <div class="welcome-message">🎉 Welcome to Jet Connect!</div>
                
                <div class="greeting">Hello <strong>${name}</strong>,</div>
                
                <p>We're excited to welcome you to <strong>Jet Connect</strong>, Tunisia's premier freelancing platform. Your account has been successfully created and you can now access all our features.</p>
                
                <div class="credentials-box">
                    <div class="credentials-title">🔐 Your Login Credentials</div>
                    
                    <div class="credential-item">
                        <span class="credential-label">Email:</span>
                        <span class="credential-value">${email}</span>
                    </div>
                    
                    <div class="credential-item">
                        <span class="credential-label">Password:</span>
                        <span class="credential-value">${password}</span>
                    </div>
                </div>
                
                <div style="text-align: center;">
                    <a href="https://connect.jetunisie.com" class="login-button">
                        🚀 Access Your Account
                    </a>
                </div>
                
                <div class="instructions">
                    <h3>Getting Started:</h3>
                    <ul>
                        <li>Click the button above to access the platform</li>
                        <li>Log in using your credentials</li>
                        <li><strong>Change your password</strong> after your first login</li>
                        <li>Complete your profile to attract more clients</li>
                        <li>Browse available projects and start applying</li>
                    </ul>
                </div>
                
                <div class="security-note">
                    <strong>🔒 Security Reminder:</strong> For your security, please change this temporary password immediately after logging in. Never share your credentials with anyone.
                </div>
                
                <p>If you have any questions or need assistance, don't hesitate to contact our support team.</p>
                
                <p style="margin-top: 30px;">
                    Best regards,<br>
                    <strong>The Jet Connect Team</strong>
                </p>
            </div>
            
            <div class="footer">
                <p><strong>Jet Connect</strong> - Connecting Talent with Opportunity</p>
                <p>© ${new Date().getFullYear()} Jet Tunisie. All rights reserved.</p>
                <p style="font-size: 12px; color: #9ca3af;">
                    This email was sent automatically. Please do not reply to this email.
                </p>
            </div>
        </div>
    </body>
    </html>
  `

  try {
    console.log('Sending email...')
    const info = await transporter.sendMail({
      from: `"Jet Connect Team" <${from}>`,
      to,
      subject: '🎉 Welcome to Jet Connect - Your Account is Ready!',
      html,
      attachments,
    })

    console.log('Email sent successfully:')
    console.log('Message ID:', info.messageId)
    console.log('Response:', info.response)
    return true
  } catch (error) {
    console.error('Failed to send email:')
    console.error('Error details:', error)
    if (error.code) console.error('Error code:', error.code)
    if (error.response) console.error('SMTP response:', error.response)
    return false
  }
}

export async function POST(request: Request) {
  try {
    const submission = await request.json()

    // Provide defaults and generate a password if not supplied
    const plainPassword = submission.password || crypto.randomBytes(6).toString('base64')
    const hashed = await bcrypt.hash(plainPassword, 10)

    // Helper functions to map values to enum types
    const mapGender = (gender: any): 'Male' | 'Female' => {
      if (!gender) return 'Male'
      const g = String(gender).toLowerCase()
      if (g === 'male' || g === 'm') return 'Male'
      if (g === 'female' || g === 'f') return 'Female'
      return 'Male' // default
    }

    const mapYearsOfExperience = (experience: any): 'Y0_1' | 'Y1_3' | 'Y3_5' | 'Y5_PLUS' => {
      if (!experience) return 'Y0_1'
      const exp = String(experience)
      if (exp.includes('0-1') || exp.includes('0 to 1')) return 'Y0_1'
      if (exp.includes('1-3') || exp.includes('1 to 3')) return 'Y1_3'
      if (exp.includes('3-5') || exp.includes('3 to 5')) return 'Y3_5'
      if (exp.includes('5+') || exp.includes('5 or more') || exp.includes('more than 5')) return 'Y5_PLUS'
      return 'Y0_1' // default
    }

    const mapProfileType = (profileType: any): 'Telecom' | 'Development' | 'Systems_Cloud' | 'ERP_CRM' | 'Business_Intelligence' => {
      if (!profileType) return 'Development'
      const pt = String(profileType).toLowerCase()
      if (pt.includes('telecom')) return 'Telecom'
      if (pt.includes('development') || pt.includes('dev')) return 'Development'
      if (pt.includes('systems') || pt.includes('cloud')) return 'Systems_Cloud'
      if (pt.includes('erp') || pt.includes('crm')) return 'ERP_CRM'
      if (pt.includes('business') || pt.includes('intelligence') || pt.includes('bi')) return 'Business_Intelligence'
      return 'Development' // default
    }

    const mapCurrency = (currency: any): 'USD' | 'EUR' | 'TND' | null => {
      if (!currency) return null
      const c = String(currency).toUpperCase()
      if (c === 'USD' || c === 'EUR' || c === 'TND') return c as 'USD' | 'EUR' | 'TND'
      return null
    }

    const mapAvailability = (availability: any): 'Full_time' | 'Part_time' | 'Limited' | null => {
      if (!availability) return null
      const a = String(availability).toLowerCase().replace('-', '_')
      if (a.includes('full')) return 'Full_time'
      if (a.includes('part')) return 'Part_time'
      if (a.includes('limited')) return 'Limited'
      return null
    }

    // Map incoming fields to Prisma model fields
    const freelancerData = {
      firstName: submission.firstName || 'Unknown',
      lastName: submission.lastName || 'User',
      gender: mapGender(submission.gender),
      birthday: submission.birthday ? new Date(submission.birthday) : new Date(),
      phoneNumber: submission.phoneNumber || null,
      currentPosition: submission.currentPosition || submission.professionalTitle || 'Freelancer',
      yearsOfExperience: mapYearsOfExperience(submission.yearsOfExperience),
      email: submission.email,
      password: hashed,
      profileType: mapProfileType(submission.profileType),
      TJM: submission.TJM ? Number(submission.TJM) : null,
      currency: mapCurrency(submission.currency),
      languages: submission.languages || null,
      availabilityDate: submission.availabilityDate ? new Date(submission.availabilityDate) : new Date(),
      hardSkills: Array.isArray(submission.hardSkills) ? submission.hardSkills : (submission.hardSkills ? [submission.hardSkills] : []),
      certifications: Array.isArray(submission.certifications) ? submission.certifications : [],
      isVerified: true,
      isAccountComplete: !!submission.isAccountComplete,
      profileImage: submission.profileImage || null,
      professionalTitle: submission.professionalTitle || null,
      professionalSummary: submission.professionalSummary || null,
      location: submission.location || null,
      isJuniorEnterprise: !!submission.isJuniorEnterprise,
      juniorEnterpriseName: submission.juniorEnterpriseName || null,
      workExperience: submission.workExperience || null,
      education: submission.education || null,
      projects: submission.projects || null,
      githubProfile: submission.githubProfile || null,
      personalWebsite: submission.personalWebsite || null,
      availability: mapAvailability(submission.availability),
      jobsAppliedTo: [],
      savedByEnterprises: [],
      reviews: null,
      stripeCustomerId: null,
      text_representation: submission.professionalSummary ? `${submission.professionalSummary}. Skills: ${(Array.isArray(submission.hardSkills) ? submission.hardSkills.join(', ') : '')}. Experience: ${submission.yearsOfExperience || ''}.` : '',
    }

    // If Prisma client is available and DATABASE_URL set, persist
    let created = null
    try {
      created = await prisma.freelancer.create({ data: freelancerData })
    } catch (dbErr) {
      console.error('Prisma DB error creating freelancer:', dbErr)
      // fallback: return simulated response
      return Response.json({ success: false, error: 'DB error creating freelancer' }, { status: 500 })
    }

    // Send email with credentials (best-effort)
    try {
      await sendCredentialsEmail({ to: submission.email, name: `${freelancerData.firstName} ${freelancerData.lastName}`, email: submission.email, password: plainPassword })
    } catch (mailErr) {
      console.warn('Failed to send email:', mailErr)
    }

    return Response.json({ success: true, message: 'Account created', id: created.id })
  } catch (error) {
    console.error('Error creating account:', error)
    return Response.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
