# Deployment Guide

## Production Deployment

### Prerequisites
- Node.js 18+ installed
- MongoDB instance (local or cloud like MongoDB Atlas)
- AWS Account with S3 bucket configured
- Redis instance (optional, for caching)
- Domain name (optional)

### Environment Setup

#### Backend Environment Variables

Create `.env` file in `backend/` directory:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/alumni-db
JWT_ACCESS_SECRET=your-strong-secret-key-change-this
JWT_REFRESH_SECRET=your-strong-refresh-secret-change-this
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=alumni-resumes-bucket
S3_PRESIGNED_URL_EXPIRY=3600

MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=application/pdf

CORS_ORIGIN=https://your-domain.com

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@alumni-system.com

REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
```

#### Frontend Environment Variables

Create `.env.production` file in `frontend/` directory:

```env
VITE_API_URL=https://api.your-domain.com/api
VITE_MAX_FILE_SIZE=5242880
VITE_AWS_REGION=us-east-1
```

### Docker Deployment

#### Using Docker Compose

1. Update `docker-compose.yml` with your production environment variables
2. Build and start services:

```bash
docker-compose up -d --build
```

#### Manual Docker Build

**Backend:**
```bash
cd backend
docker build -t alumni-backend .
docker run -p 5000:5000 --env-file .env alumni-backend
```

**Frontend:**
```bash
cd frontend
docker build -t alumni-frontend .
docker run -p 80:80 alumni-frontend
```

### AWS Deployment

#### Backend (EC2 or ECS)

1. Launch EC2 instance or ECS cluster
2. Install Node.js 18+
3. Clone repository
4. Set environment variables
5. Build and start:

```bash
cd backend
pnpm install
pnpm build
pnpm start
```

Use PM2 for process management:

```bash
pnpm install -g pm2
pm2 start dist/index.js --name alumni-backend
pm2 save
pm2 startup
```

#### Frontend (S3 + CloudFront)

1. Build production bundle:

```bash
cd frontend
pnpm install
pnpm build
```

2. Upload `dist/` folder to S3 bucket
3. Configure S3 bucket for static website hosting
4. Set up CloudFront distribution
5. Point your domain to CloudFront

### Database Setup

#### MongoDB Atlas

1. Create MongoDB Atlas account
2. Create cluster
3. Create database user
4. Whitelist your server IP
5. Get connection string
6. Update `MONGODB_URI` in `.env`

### S3 Bucket Configuration

1. Create S3 bucket
2. Enable versioning
3. Configure bucket policy (private)
4. Set up CORS
5. Create IAM user with S3 permissions
6. Add credentials to `.env`

### Health Checks

- Backend: `GET /api/health`
- Frontend: Check if app loads correctly

### Monitoring

- Set up CloudWatch for AWS services
- Monitor application logs
- Set up error tracking (Sentry, etc.)
- Monitor database performance
- Track S3 storage costs

### SSL/HTTPS

- Use CloudFront or Load Balancer with SSL certificate
- Configure domain to use HTTPS
- Update CORS_ORIGIN to use HTTPS

### Backup Strategy

1. Database backups (automated MongoDB Atlas backups)
2. S3 versioning enabled
3. Run backup script regularly:

```bash
cd backend
pnpm backup
```

### Scaling

- Use load balancer for multiple backend instances
- Enable S3 Transfer Acceleration
- Use CloudFront CDN for frontend
- Scale MongoDB as needed
- Use Redis for session/cache management

