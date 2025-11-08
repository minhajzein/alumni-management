# API Documentation

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://api.your-domain.com/api`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Swagger UI

When running in development mode, API documentation is available at:

```
http://localhost:5000/api-docs
```

## Endpoints

### Authentication

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "fullName": "John Doe",
  "department": "Computer Science",
  "yearOfPassing": 2020,
  "careerInterests": ["Software Engineering"],
  "contactNumber": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "userId",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "user"
    },
    "accessToken": "jwt_token"
  }
}
```

#### POST /api/auth/login
Login user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123!",
  "rememberMe": true
}
```

#### POST /api/auth/refresh
Refresh access token using refresh token from cookie.

#### POST /api/auth/logout
Logout user (requires authentication).

#### GET /api/auth/me
Get current user information (requires authentication).

### Resumes

#### POST /api/resumes/upload
Upload a resume (requires authentication).

**Request:** multipart/form-data
- `resume`: PDF file
- `department`: string (optional)
- `yearOfPassing`: number (optional)
- `skills`: JSON string array (optional)

#### GET /api/resumes/list
List user's resumes (requires authentication).

**Query Parameters:**
- `page`: number (default: 1)
- `limit`: number (default: 10)
- `sortBy`: string (optional)
- `sortOrder`: "asc" | "desc" (default: "desc")

#### GET /api/resumes/:id
Get resume details (requires authentication).

#### GET /api/resumes/:id/download
Get pre-signed download URL (requires authentication).

**Response:**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://s3.amazonaws.com/...",
    "expiresIn": 3600
  }
}
```

#### DELETE /api/resumes/:id
Delete a resume (requires authentication).

#### PUT /api/resumes/:id
Update resume metadata (requires authentication).

### Admin Endpoints

All admin endpoints require admin role.

#### GET /api/resumes/admin/all
Get all resumes with pagination.

#### POST /api/resumes/admin/delete-multiple
Bulk delete resumes.

**Request Body:**
```json
{
  "ids": ["resumeId1", "resumeId2"]
}
```

#### GET /api/resumes/admin/statistics
Get resume statistics.

### Analytics (Admin Only)

#### GET /api/analytics/statistics
Get comprehensive statistics.

#### GET /api/analytics/departments
Get statistics by department.

#### GET /api/analytics/years
Get statistics by year.

#### GET /api/analytics/search
Search resumes with filters.

**Query Parameters:**
- `q`: search term
- `department`: filter by department
- `yearOfPassing`: filter by year
- `page`: page number
- `limit`: items per page

### Export (Admin Only)

#### POST /api/export/zip
Export selected resumes as ZIP.

**Request Body:**
```json
{
  "resumeIds": ["id1", "id2"]
}
```

#### GET /api/export/csv
Export all resumes as CSV.

#### GET /api/export/excel
Export all resumes as Excel file.

### Activity Logs (Admin Only)

#### GET /api/activity-logs
Get activity logs.

**Query Parameters:**
- `userId`: filter by user
- `action`: filter by action
- `resourceType`: filter by resource type
- `startDate`: ISO date string
- `endDate`: ISO date string
- `page`: page number
- `limit`: items per page

### Profile

#### POST /api/profile/upload
Upload profile picture (requires authentication).

**Request:** multipart/form-data
- `profilePicture`: image file

#### GET /api/profile/:userId?
Get profile picture URL (requires authentication).

### Two-Factor Authentication (Admin Only)

#### POST /api/2fa/generate-secret
Generate 2FA secret and QR code.

#### POST /api/2fa/enable
Enable 2FA.

**Request Body:**
```json
{
  "token": "123456"
}
```

#### POST /api/2fa/disable
Disable 2FA.

#### POST /api/2fa/backup-codes
Generate backup codes.

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message"
}
```

**Status Codes:**
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Rate Limiting

- General: 100 requests per 15 minutes
- Authentication: 5 requests per 15 minutes
- File Upload: 10 requests per hour

