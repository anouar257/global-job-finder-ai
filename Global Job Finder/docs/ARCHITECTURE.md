# Architecture Documentation - Global Job Finder AI

## System Overview

Global Job Finder AI is a microservices-based web application that aggregates remote job listings from multiple external APIs and provides AI-powered job description summaries using Natural Language Processing.

## Architecture Style

**Simplified Microservices Architecture** suitable for academic projects with a 2-month development timeline.

## Components

### 1. Frontend Service (Angular 18 + Tailwind CSS)
- **Technology**: Angular 18 with standalone components
- **Styling**: Tailwind CSS for modern, responsive UI
- **State Management**: RxJS observables
- **Authentication**: JWT token stored in localStorage
- **Features**:
  - User registration and login
  - Job search with filters (keyword, location, job type)
  - Pagination for job listings
  - Modal view for job details
  - AI-generated summaries display

### 2. Job Portal Service (Spring Boot 3.x)
- **Technology**: Spring Boot 3.2.0 with Java 17
- **Database**: MySQL 8.0
- **Security**: JWT-based authentication with Spring Security
- **ORM**: Spring Data JPA with Hibernate
- **API Documentation**: Swagger/OpenAPI 3.0

**Key Responsibilities**:
- User authentication and authorization
- Job CRUD operations
- Search and filter jobs with pagination
- Scheduled job fetching from external APIs
- REST client to communicate with AI service

**Layers**:
1. **Controller Layer**: REST endpoints
2. **Service Layer**: Business logic
3. **Repository Layer**: Data access
4. **Model Layer**: JPA entities
5. **Security Layer**: JWT utilities and filters

### 3. AI Summarizer Service (Python FastAPI)
- **Technology**: FastAPI (Python 3.11)
- **NLP Library**: Sumy with LSA (Latent Semantic Analysis)
- **Features**:
  - Stateless service
  - No database required
  - Fast text summarization
  - Automatic API documentation

### 4. MySQL Database
- **Version**: MySQL 8.0
- **Tables**:
  - `users`: User accounts and credentials
  - `jobs`: Aggregated job listings

## Communication Flow

```
[User Browser] 
    ↓ HTTP/HTTPS
[Angular Frontend (Nginx)]
    ↓ REST API + JWT
[Spring Boot Backend]
    ↓ JPA/JDBC          ↓ HTTP POST
[MySQL Database]    [Python AI Service]
                        ↓ Sumy (LSA)
                    [NLP Processing]
```

## External Integrations

### Job APIs
1. **Remotive API**
   - URL: https://remotive.com/api/remote-jobs
   - No authentication required
   - Returns: Remote job listings with company info

2. **Arbeitnow API**
   - URL: https://www.arbeitnow.com/api/job-board-api
   - No authentication required
   - Returns: Job board data

### Scheduled Task
- **Frequency**: Every 12 hours
- **Implementation**: Spring `@Scheduled` annotation
- **Cron Expression**: `0 0 */12 * * *`
- **Error Handling**: Graceful degradation if APIs fail

## Security Architecture

### Authentication Flow
1. User registers/logs in via frontend
2. Backend validates credentials
3. JWT token generated with 24-hour expiration
4. Frontend stores token in localStorage
5. All subsequent requests include JWT in Authorization header
6. Backend validates token on each request

### Authorization
- **Public Endpoints**: `/api/auth/**`, Swagger docs
- **Protected Endpoints**: All job-related endpoints
- **JWT Filter**: Intercepts requests and validates tokens

### Password Security
- Passwords hashed using BCrypt
- Minimum 6 characters enforced
- Never stored in plain text

## Data Flow

### User Registration
```
Frontend → POST /api/auth/register → AuthController 
  → AuthService → Hash Password → UserRepository 
  → MySQL → Return JWT
```

### Job Search
```
Frontend → GET /api/jobs/search?keyword=X → JobController 
  → JobService → JobRepository → MySQL 
  → Return Page<JobDTO>
```

### AI Summary Generation
```
Frontend → GET /api/jobs/{id}/summarize → JobController 
  → AiSummarizerService → POST /summarize → FastAPI 
  → Sumy LSA → Return Summary
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME
);
```

### Jobs Table
```sql
CREATE TABLE jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    description TEXT,
    job_type VARCHAR(100),
    location VARCHAR(255),
    salary VARCHAR(100),
    company_logo VARCHAR(500),
    url VARCHAR(500),
    tags VARCHAR(1000),
    external_id VARCHAR(255) UNIQUE,
    source_api VARCHAR(100),
    published_at DATETIME,
    created_at DATETIME NOT NULL,
    updated_at DATETIME
);
```

## Deployment Architecture

### Docker Compose Orchestration
- **Network**: Custom bridge network for inter-service communication
- **Volumes**: Persistent MySQL data storage
- **Health Checks**: Ensures services are ready before dependent services start
- **Build Context**: Multi-stage builds for optimized images

### Container Images
1. **mysql:8.0** - Official MySQL image
2. **job-portal-service** - Custom Spring Boot image (Maven + JDK 17)
3. **ai-summarizer-service** - Custom Python image (Python 3.11-slim)
4. **frontend** - Multi-stage build (Node 18 + Nginx Alpine)

## Scalability Considerations

### Current Setup (Academic Project)
- Single instance of each service
- Suitable for < 1000 concurrent users
- Local development and demonstration

### Production Enhancements
1. **Load Balancing**: Nginx reverse proxy for multiple backend instances
2. **Database**: Read replicas for scaling reads
3. **Caching**: Redis for frequently accessed data
4. **Message Queue**: RabbitMQ for async job processing
5. **Container Orchestration**: Kubernetes instead of Docker Compose
6. **Monitoring**: Prometheus + Grafana
7. **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## Error Handling Strategy

### Backend
- Global exception handler with `@ControllerAdvice`
- Graceful degradation for external API failures
- Fallback to truncated description if AI service unavailable

### Frontend
- User-friendly error messages
- Loading states for async operations
- Retry mechanism for failed requests

### AI Service
- Input validation with Pydantic
- Exception handling with appropriate HTTP status codes
- Fallback summary if NLP processing fails

## Performance Optimization

1. **Database Indexing**: On email, external_id, created_at
2. **Lazy Loading**: JPA fetch strategies optimized
3. **Pagination**: All list endpoints support pagination
4. **Connection Pooling**: HikariCP (Spring Boot default)
5. **Multi-stage Docker Builds**: Reduced image sizes
6. **Nginx Gzip**: Compressed frontend assets

## Monitoring and Logging

### Spring Boot Actuator
- Health check endpoint: `/actuator/health`
- Metrics: `/actuator/metrics`
- Info: `/actuator/info`

### Application Logs
- **Backend**: SLF4J with Logback
- **AI Service**: Python logging module
- **Frontend**: Browser console

## Future Enhancements

1. **Email Notifications**: Job alerts based on user preferences
2. **Saved Jobs**: Bookmark functionality
3. **Resume Upload**: Store and parse resumes
4. **Application Tracking**: Track application status
5. **Advanced AI**: Job matching based on skills
6. **Social Login**: OAuth2 with Google, LinkedIn
7. **Admin Dashboard**: Manage jobs and users
8. **Analytics**: Job market trends and insights
