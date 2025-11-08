# Alumni Management System - Production-Ready MERN Stack Application

A comprehensive, production-grade Alumni Management System built with the MERN stack (MongoDB, Express, React, Node.js) featuring AWS S3 integration for file storage, JWT authentication, and advanced features.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based authentication with access and refresh tokens
- **Resume Management**: Upload, download, and manage resumes with AWS S3 integration
- **User Dashboard**: View and manage your uploaded resumes
- **Admin Dashboard**: Comprehensive admin panel with analytics and management tools
- **File Storage**: Secure file storage using AWS S3 with pre-signed URLs
- **Email Notifications**: Welcome emails and upload confirmations

### Advanced Features
- **Real-time Updates**: WebSocket integration for live notifications
- **Analytics Dashboard**: Statistics and charts for alumni data
- **Full-text Search**: Search resumes by keywords
- **Export Functionality**: Export data to CSV/Excel
- **Activity Logs**: Audit trail for all user actions
- **Two-Factor Authentication**: 2FA for admin accounts
- **Profile Pictures**: Upload and manage profile pictures
- **Password Reset**: Forgot password functionality

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Storage**: AWS S3 (multer-s3)
- **Email**: Nodemailer
- **Validation**: express-validator
- **Security**: Helmet, CORS, rate limiting
- **Logging**: Winston

### Frontend
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **UI Components**: shadcn/ui (Radix UI)
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form with Zod validation
- **Routing**: React Router
- **Animations**: Framer Motion

## 📋 Prerequisites

- Node.js 18+ and pnpm
- MongoDB (local or cloud instance)
- AWS Account with S3 bucket configured
- Email service credentials (for email notifications)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Inciem
```

### 2. Backend Setup

```bash
cd backend
pnpm install
```

Create a `.env` file in the `backend` directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/alumni-db

JWT_ACCESS_SECRET=your-access-secret-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET_NAME=alumni-resumes-bucket
S3_PRESIGNED_URL_EXPIRY=3600

MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=application/pdf

CORS_ORIGIN=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@alumni-system.com

REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Frontend Setup

```bash
cd ../frontend
pnpm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_MAX_FILE_SIZE=5242880
VITE_AWS_REGION=us-east-1
```

## 🚀 Running the Application

### Backend

```bash
cd backend
pnpm dev
```

The backend will run on `http://localhost:5000`

### Frontend

```bash
cd frontend
pnpm dev
```

The frontend will run on `http://localhost:5173`

## ☁️ AWS S3 Setup

### 1. Create S3 Bucket

1. Log in to AWS Console
2. Navigate to S3
3. Create a new bucket with a unique name
4. Choose a region (e.g., us-east-1)
5. Configure bucket settings:
   - **Versioning**: Enabled
   - **Encryption**: Server-side encryption (AES-256)
   - **Block Public Access**: Keep enabled (private bucket)

### 2. Configure CORS

Add the following CORS configuration to your bucket:

```json
[
  {
    "AllowedOrigins": ["http://localhost:5173", "https://your-domain.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

### 3. Create IAM User

1. Go to IAM → Users → Create User
2. Enable programmatic access
3. Attach the following policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket-name",
        "arn:aws:s3:::your-bucket-name/*"
      ]
    }
  ]
}
```

4. Save the Access Key ID and Secret Access Key
5. Add these credentials to your backend `.env` file

### 4. Bucket Policy (Optional)

To ensure private access, add this bucket policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyPublicAccess",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*",
      "Condition": {
        "StringNotEquals": {
          "aws:PrincipalAccount": "YOUR_AWS_ACCOUNT_ID"
        }
      }
    }
  ]
}
```

## 📁 Project Structure

```
Inciem/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Mongoose models
│   │   ├── repositories/    # Data access layer
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utility functions
│   │   └── index.ts         # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   ├── auth/       # Auth components
│   │   │   ├── resume/     # Resume components
│   │   │   └── admin/      # Admin components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx         # Main app component
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🔐 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT tokens with short expiry (15min access, 7 days refresh)
- Refresh token rotation
- Rate limiting on authentication endpoints
- CORS configuration
- Helmet.js for security headers
- Input validation and sanitization
- Private S3 bucket with pre-signed URLs
- File type validation (magic number checking)

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Resumes
- `POST /api/resumes/upload` - Upload resume
- `GET /api/resumes/list` - List user's resumes
- `GET /api/resumes/:id` - Get resume details
- `GET /api/resumes/:id/download` - Get download URL
- `DELETE /api/resumes/:id` - Delete resume
- `PUT /api/resumes/:id` - Update resume metadata

### Admin
- `GET /api/resumes/admin/all` - Get all resumes (admin)
- `POST /api/resumes/admin/delete-multiple` - Bulk delete (admin)
- `GET /api/resumes/admin/statistics` - Get statistics (admin)

## 🧪 Testing

```bash
# Backend tests
cd backend
pnpm test

# Frontend tests
cd frontend
pnpm test
```

## 🚢 Deployment

### Backend Deployment

1. Build the TypeScript code:
```bash
cd backend
pnpm build
```

2. Deploy to your hosting platform (Heroku, AWS, DigitalOcean, etc.)
3. Set environment variables in your hosting platform
4. Ensure MongoDB is accessible from your deployment

### Frontend Deployment

1. Build for production:
```bash
cd frontend
pnpm build
```

2. Deploy the `dist` folder to your hosting platform (Vercel, Netlify, etc.)
3. Update `VITE_API_URL` to point to your backend URL

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📚 Additional Documentation

- [API Documentation](./API_DOCUMENTATION.md) - Complete API reference
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment instructions

## 📧 Support

For support, email support@alumni-system.com or create an issue in the repository.

## 🎯 Key Features Implemented

✅ **Complete Authentication System** - JWT with refresh tokens, role-based access  
✅ **AWS S3 Integration** - Secure file storage with pre-signed URLs  
✅ **Resume Management** - Upload, download, delete with S3  
✅ **Admin Dashboard** - Analytics, search, bulk operations  
✅ **Email Notifications** - Welcome emails and upload confirmations  
✅ **Real-time Updates** - WebSocket notifications  
✅ **Analytics & Charts** - Statistics and visualizations  
✅ **Export Functionality** - CSV, Excel, ZIP exports  
✅ **Activity Logging** - Complete audit trail  
✅ **Two-Factor Authentication** - 2FA for admin accounts  
✅ **Profile Pictures** - S3-based avatar uploads  
✅ **AWS Textract** - PDF text extraction for search  
✅ **Redis Caching** - Performance optimization  
✅ **Code Splitting** - Optimized bundle sizes  
✅ **Error Boundaries** - Graceful error handling  
✅ **API Documentation** - Swagger/OpenAPI docs  
✅ **Docker Support** - Containerized deployment  
✅ **Testing Setup** - Jest configuration  

---

**Built with ❤️ using MERN Stack and AWS S3**

