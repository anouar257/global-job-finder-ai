# API Documentation - Global Job Finder AI

## Base URLs

- **Backend API**: http://localhost:8080
- **AI Service**: http://localhost:8000
- **Interactive Docs**: 
  - Backend: http://localhost:8080/swagger-ui.html
  - AI Service: http://localhost:8000/docs

## Authentication Endpoints

### 1. Register User
Create a new user account.

**Endpoint**: `POST /api/auth/register`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "user@example.com",
  "fullName": "John Doe",
  "role": "USER"
}
```

**Error Responses**:
- `400 Bad Request`: Validation failed or email already exists
- `500 Internal Server Error`: Server error

---

### 2. Login User
Authenticate and receive JWT token.

**Endpoint**: `POST /api/auth/login`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "user@example.com",
  "fullName": "John Doe",
  "role": "USER"
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid credentials
- `400 Bad Request`: Validation failed

---

## Job Endpoints

**Note**: All job endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### 3. Search Jobs
Search and filter jobs with pagination.

**Endpoint**: `GET /api/jobs/search`

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| keyword | string | No | Search in title, company, description |
| location | string | No | Filter by location |
| jobType | string | No | Filter by job type |
| page | number | No | Page number (default: 0) |
| size | number | No | Page size (default: 10) |
| sortBy | string | No | Sort field (default: createdAt) |
| sortDir | string | No | Sort direction: ASC or DESC (default: DESC) |

**Example Request**:
```
GET /api/jobs/search?keyword=developer&location=remote&page=0&size=10
```

**Response** (200 OK):
```json
{
  "content": [
    {
      "id": 1,
      "title": "Senior Full Stack Developer",
      "company": "Tech Corp",
      "description": "We are looking for...",
      "jobType": "Full-time",
      "location": "Remote",
      "salary": "$100k - $150k",
      "companyLogo": "https://example.com/logo.png",
      "url": "https://example.com/job/123",
      "tags": "JavaScript, React, Node.js",
      "sourceApi": "Remotive",
      "publishedAt": "2024-01-15T10:30:00",
      "createdAt": "2024-01-15T11:00:00"
    }
  ],
  "totalElements": 100,
  "totalPages": 10,
  "size": 10,
  "number": 0
}
```

---

### 4. Get Job by ID
Retrieve detailed information about a specific job.

**Endpoint**: `GET /api/jobs/{id}`

**Path Parameters**:
- `id`: Job ID (number)

**Response** (200 OK):
```json
{
  "id": 1,
  "title": "Senior Full Stack Developer",
  "company": "Tech Corp",
  "description": "Detailed job description...",
  "jobType": "Full-time",
  "location": "Remote",
  "salary": "$100k - $150k",
  "companyLogo": "https://example.com/logo.png",
  "url": "https://example.com/job/123",
  "tags": "JavaScript, React, Node.js",
  "sourceApi": "Remotive",
  "publishedAt": "2024-01-15T10:30:00",
  "createdAt": "2024-01-15T11:00:00"
}
```

**Error Responses**:
- `404 Not Found`: Job not found

---

### 5. Get AI Summary
Get an AI-generated summary of a job description.

**Endpoint**: `GET /api/jobs/{id}/summarize`

**Path Parameters**:
- `id`: Job ID (number)

**Response** (200 OK):
```json
{
  "summary": "This position requires a senior developer with expertise in full-stack development. The role involves working with modern JavaScript frameworks and building scalable applications. Remote work is available with competitive compensation."
}
```

**Error Responses**:
- `404 Not Found`: Job not found
- `500 Internal Server Error`: AI service unavailable (fallback to truncated description)

---

### 6. Create Job (Admin Only)
Create a new job listing.

**Endpoint**: `POST /api/jobs`

**Request Body**:
```json
{
  "title": "Software Engineer",
  "company": "Example Inc",
  "description": "Full job description...",
  "jobType": "Full-time",
  "location": "New York, NY",
  "salary": "$80k - $120k",
  "url": "https://example.com/apply"
}
```

**Response** (200 OK): Same as Get Job by ID

---

### 7. Delete Job (Admin Only)
Delete a job listing.

**Endpoint**: `DELETE /api/jobs/{id}`

**Path Parameters**:
- `id`: Job ID (number)

**Response**: `204 No Content`

---

## AI Service Endpoints

### 8. Summarize Text
Generate a summary using LSA algorithm.

**Endpoint**: `POST /summarize`

**Request Body**:
```json
{
  "text": "Long text content to be summarized...",
  "sentence_count": 3
}
```

**Parameters**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| text | string | Yes | Text to summarize (min 1 char) |
| sentence_count | number | No | Number of sentences (default: 3, range: 1-10) |

**Response** (200 OK):
```json
{
  "summary": "This is the first key sentence. Here is the second important point. Finally, the third summary sentence."
}
```

**Error Responses**:
- `400 Bad Request`: Invalid request (empty text)
- `422 Unprocessable Entity`: Validation error
- `500 Internal Server Error`: Summarization failed

---

### 9. Health Check (AI Service)
Check if the AI service is running.

**Endpoint**: `GET /`

**Response** (200 OK):
```json
{
  "status": "healthy",
  "service": "AI Summarizer Service",
  "version": "1.0.0"
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "timestamp": "2024-01-15T12:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Detailed error message",
  "path": "/api/jobs/search"
}
```

## Rate Limiting

Currently, no rate limiting is implemented. For production, consider:
- 100 requests per minute per IP
- 1000 requests per hour per user

## CORS Policy

- **Allowed Origins**: http://localhost:4200
- **Allowed Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Allowed Headers**: All
- **Credentials**: Enabled

## Testing with cURL

### Register and Login
```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","fullName":"Test User"}'

# Login and save token
TOKEN=$(curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}' \
  | jq -r '.token')
```

### Search Jobs
```bash
curl -X GET "http://localhost:8080/api/jobs/search?keyword=developer" \
  -H "Authorization: Bearer $TOKEN"
```

### Get AI Summary
```bash
curl -X GET "http://localhost:8080/api/jobs/1/summarize" \
  -H "Authorization: Bearer $TOKEN"
```

## Interactive API Documentation

Visit these URLs when services are running:
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **FastAPI Docs**: http://localhost:8000/docs
- **FastAPI ReDoc**: http://localhost:8000/redoc
