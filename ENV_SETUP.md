# Environment Variables Setup Guide

## 📍 Where to Store Environment Variables

### Development Environment

#### Backend Environment Variables

**Location:** `backend/.env`

1. Copy the example file:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Edit `backend/.env` and fill in your actual values:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/alumni-db
   JWT_ACCESS_SECRET=your-actual-secret-key-here
   AWS_ACCESS_KEY_ID=your-actual-aws-key
   # ... etc
   ```

**Important:** The `.env` file is already in `.gitignore`, so it will NOT be committed to git.

#### Frontend Environment Variables

**Location:** `frontend/.env` or `frontend/.env.local`

1. Copy the example file:
   ```bash
   cd frontend
   cp .env.example .env
   ```

2. Edit `frontend/.env` and fill in your values:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

**Note:** Vite requires the `VITE_` prefix for environment variables to be exposed to the client.

### Production Environment

#### Option 1: Hosting Platform Environment Variables

Most hosting platforms provide environment variable management:

**Backend (Heroku, Railway, Render, etc.):**
- Go to your app settings
- Find "Environment Variables" or "Config Vars"
- Add each variable from `backend/.env.example`

**Frontend (Vercel, Netlify, etc.):**
- Go to project settings
- Find "Environment Variables"
- Add variables with `VITE_` prefix

#### Option 2: Docker Environment Variables

**Using docker-compose.yml:**
```yaml
services:
  backend:
    environment:
      - NODE_ENV=production
      - MONGODB_URI=${MONGODB_URI}
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      # ... etc
```

**Or using .env file:**
```bash
# Create .env file in project root
docker-compose --env-file .env up
```

#### Option 3: Server Environment Variables

**Linux/Unix (systemd service):**
```ini
[Service]
Environment="NODE_ENV=production"
Environment="MONGODB_URI=mongodb://..."
# ... etc
```

**Or export in shell:**
```bash
export NODE_ENV=production
export MONGODB_URI=mongodb://...
```

## 🔒 Security Best Practices

### ✅ DO:

1. **Use `.env` files for local development** - They're gitignored
2. **Use platform environment variables for production** - Never hardcode secrets
3. **Rotate secrets regularly** - Especially JWT secrets and AWS keys
4. **Use different secrets for different environments** - Dev, staging, prod
5. **Use strong, random secrets** - Generate with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

### ❌ DON'T:

1. **Never commit `.env` files** - They're in `.gitignore` for a reason
2. **Never hardcode secrets in code** - Always use environment variables
3. **Never share `.env` files** - Use `.env.example` as template
4. **Never use production secrets in development** - Use separate values
5. **Never log environment variables** - They might appear in logs

## 📋 Required Environment Variables

### Backend (All Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/alumni-db` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | Generate random 32+ char string |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Generate random 32+ char string |
| `AWS_ACCESS_KEY_ID` | AWS access key | From AWS IAM user |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | From AWS IAM user |
| `S3_BUCKET_NAME` | S3 bucket name | `alumni-resumes-bucket` |
| `AWS_REGION` | AWS region | `us-east-1` |

### Backend (Optional but Recommended)

| Variable | Description | Default |
|----------|-------------|---------|
| `SMTP_USER` | Email service username | - |
| `SMTP_PASS` | Email service password | - |
| `REDIS_HOST` | Redis host for caching | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |

### Frontend (Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api` |

## 🚀 Quick Start

1. **Backend Setup:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your values
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   cp .env.example .env
   # Edit .env with your values
   ```

3. **Generate Secrets:**
   ```bash
   # Generate JWT secrets
   node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   ```

## 📝 Example .env Files

### backend/.env (Development)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/alumni-db
JWT_ACCESS_SECRET=dev-access-secret-change-in-production
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
S3_BUCKET_NAME=alumni-resumes-dev
CORS_ORIGIN=http://localhost:5173
```

### frontend/.env (Development)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🔍 Verifying Environment Variables

### Backend
```bash
cd backend
node -e "require('dotenv').config(); console.log(process.env.MONGODB_URI)"
```

### Frontend
```bash
cd frontend
# Vite automatically loads .env files
# Check in browser console: import.meta.env.VITE_API_URL
```

## 🆘 Troubleshooting

**Problem:** Environment variables not loading
- **Solution:** Make sure `.env` file is in the correct directory (backend/ or frontend/)
- **Solution:** Restart your dev server after changing `.env`

**Problem:** Frontend variables not available
- **Solution:** Make sure variables start with `VITE_` prefix
- **Solution:** Restart Vite dev server

**Problem:** "Cannot find module" errors
- **Solution:** Make sure `dotenv` is installed in backend
- **Solution:** Check that `.env` file exists and has correct format

## 📚 Additional Resources

- [dotenv documentation](https://github.com/motdotla/dotenv)
- [Vite environment variables](https://vitejs.dev/guide/env-and-mode.html)
- [AWS IAM best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)

