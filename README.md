# Jet Connect Admin Dashboard

A comprehensive admin dashboard for managing freelancer submissions and analytics for Jet Connect, Tunisia's premier freelancing platform.

## 🚀 Features

- **Admin Authentication**: Secure JWT-based login system
- **Submission Management**: View and manage freelancer applications
- **Account Creation**: Convert submissions to freelancer accounts with automated email notifications
- **Analytics Dashboard**: Comprehensive statistics with interactive charts
- **Email Integration**: Automated credential delivery with professional templates
- **Database Integration**: MongoDB with Prisma ORM
- **Responsive Design**: Modern UI with Radix UI components and TailwindCSS

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **pnpm** (recommended)
- **MongoDB** database (MongoDB Atlas recommended)
- **SMTP Email Service** (for sending credentials)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd admin-join
   ```

2. **Install dependencies**
   ```bash
   # Using pnpm (recommended)
   pnpm install
   
   # Or using npm
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory and add the following variables:

   ```env
   # Database
   MONGO_URI="your_mongodb_connection_string"
   
   # JWT Authentication
   JWT_SECRET="your_super_secret_jwt_key_here"
   
   # Email Configuration (SMTP)
   EMAIL_HOST="ssl0.ovh.net"          # Or your SMTP server
   EMAIL_PORT="587"                    # SMTP port
   EMAIL_USER="your_email@domain.com"  # SMTP username
   EMAIL_PASS="your_email_password"    # SMTP password
   FROM_EMAIL="noreply@jetunisie.com"  # Sender email address
   
   # Alternative SMTP variable names (fallback)
   SMTP_HOST="ssl0.ovh.net"
   SMTP_PORT="587"
   SMTP_USER="your_email@domain.com"
   SMTP_PASS="your_email_password"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   pnpm prisma:generate
   
   # Seed the database with admin user
   pnpm prisma:seed
   ```

   This will create an admin user with:
   - **Email**: `admin@formjetxpo.com`
   - **Password**: `25311311`

## 🏃‍♂️ Running the Project

### Development Mode
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

## 📱 Usage

### Admin Login
1. Navigate to `http://localhost:3000`
2. Use the seeded admin credentials:
   - Email: `admin@formjetxpo.com`
   - Password: `25311311`

### Dashboard Features

#### Submissions Management
- View all freelancer submissions in a table format
- Create freelancer accounts from submissions
- Automatic email uniqueness checking
- Bulk export functionality

#### Account Creation
- Convert submissions to verified freelancer accounts
- Generate secure passwords automatically
- Send professional welcome emails with credentials
- Automatic account verification (`isVerified: true`)

#### Analytics & Statistics
- **Submissions Analytics**: Charts by Junior Enterprise
- **Freelancer Analytics**: Distribution and TJM analysis
- **Interactive Charts**: Pie charts, bar charts with Recharts
- **Detailed Breakdowns**: Gender, faculty, location statistics

## 🗃️ Database Schema

### Admin Model
- Email/password authentication
- JWT token management
- Role-based access control

### Freelancer Model
- Complete profile information
- Skills and certifications
- Experience levels and TJM rates
- Junior enterprise affiliations
- Email verification status

## 📧 Email System

### SMTP Configuration
The system supports automated email delivery for:
- Account creation notifications
- Professional welcome templates
- Credential delivery with security reminders

### Email Templates
- Responsive HTML design
- Company branding integration
- Security best practices
- Call-to-action buttons

## 🔧 API Endpoints

### Authentication
- `POST /api/login` - Admin login
- `POST /api/check-emails` - Check email existence

### Account Management
- `POST /api/create-account` - Create freelancer account
- `GET /api/submissions` - Get all submissions
- `GET /api/stats` - Get analytics data

### Utilities
- `POST /api/test-email` - Test SMTP configuration
- `GET /api/export-excel` - Export data to Excel

## 🎨 Tech Stack

### Frontend
- **Next.js 16.0.0** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS 4.1.9** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Recharts 2.15.4** - Chart visualization
- **Lucide React** - Icon library

### Backend
- **Next.js API Routes** - Serverless functions
- **Prisma 6.19.0** - Database ORM
- **MongoDB** - NoSQL database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **nodemailer** - Email delivery

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **TypeScript 5** - Static type checking

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy with automatic builds

### Manual Deployment
1. Build the application: `pnpm build`
2. Set production environment variables
3. Start with: `pnpm start`

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Input validation and sanitization
- CORS protection
- Environment variable security
- Email uniqueness validation

## 📋 Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm prisma:generate` - Generate Prisma client
- `pnpm prisma:seed` - Seed database with admin user

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection**
   - Verify MongoDB URI is correct
   - Check network access in MongoDB Atlas
   - Ensure IP whitelist includes your server

2. **Email Delivery**
   - Verify SMTP credentials
   - Check email provider settings
   - Test with `/api/test-email` endpoint

3. **Build Errors**
   - Clear node_modules: `rm -rf node_modules && pnpm install`
   - Regenerate Prisma client: `pnpm prisma:generate`

### Environment Variables
Make sure all required environment variables are set:
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` - SMTP config

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is private and proprietary to Jet Tunisie.

## 📞 Support

For support and questions, contact the Jet Connect development team.

---

**Built with ❤️ for Jet Connect - Connecting Talent with Opportunity**