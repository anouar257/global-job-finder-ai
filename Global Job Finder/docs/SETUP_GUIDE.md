# Setup Guide - Global Job Finder AI

## Prerequisites

### Required Software
- **Docker Desktop** (latest version)
- **Docker Compose** (v3.8+)
- **Git** for version control

### Optional (for local development)
- **Java 17+** and Maven 3.6+
- **Node.js 18+** and npm
- **Python 3.11+**
- **MySQL 8.0**

## Quick Start with Docker

### 1. Clone the Repository
```bash
cd "C:\Users\GIGABYTE\Desktop\Projects\Global Job Finder"
```

### 2. Start All Services
```bash
docker-compose up --build
```

This command will:
- Build all service images
- Start MySQL database
- Start AI Summarizer service (Python FastAPI)
- Start Job Portal service (Spring Boot)
- Start Frontend (Angular + Nginx)

### 3. Wait for Services to be Ready
The services will be available at:
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8080
- **AI Service**: http://localhost:8000
- **Swagger UI**: http://localhost:8080/swagger-ui.html
- **AI Docs**: http://localhost:8000/docs

**Initial startup may take 2-3 minutes** for Maven dependencies and Spring Boot initialization.

### 4. Create Your First Account
1. Open http://localhost:4200
2. Click "Sign up"
3. Fill in your details
4. Start browsing jobs!

## Local Development Setup

### Backend (Spring Boot)

```bash
cd job-portal-service

# Install dependencies and run
./mvnw clean install
./mvnw spring-boot:run
```

**Note**: Make sure MySQL is running locally on port 3306 with the credentials in `application.properties`.

### AI Service (Python)

```bash
cd ai-summarizer-service

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Download NLTK data
python -c "import nltk; nltk.download('punkt')"

# Run service
uvicorn main:app --reload --port 8000
```

### Frontend (Angular)

```bash
cd frontend

# Install dependencies
npm install

# Run development server
ng serve
```

## Environment Configuration

### Backend Environment Variables

Edit `job-portal-service/src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/job_portal_db
spring.datasource.username=root
spring.datasource.password=yourpassword

# AI Service URL
ai.service.url=http://localhost:8000

# JWT Secret (generate your own for production)
jwt.secret=your-secret-key-here
```

### Frontend Environment

Edit `frontend/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
```

## Troubleshooting

### Issue: Port Already in Use
```bash
# Check which process is using the port
netstat -ano | findstr :8080  # Windows
# lsof -i :8080  # Linux/Mac

# Stop the process or change the port in docker-compose.yml
```

### Issue: MySQL Connection Failed
```bash
# Check if MySQL container is running
docker ps | findstr mysql

# View MySQL logs
docker logs global-job-finder-mysql

# Restart MySQL service
docker-compose restart mysql-db
```

### Issue: Frontend Not Loading
```bash
# Check frontend logs
docker logs global-job-finder-frontend

# Rebuild frontend only
docker-compose up -d --build frontend
```

### Issue: No Jobs Displayed
The system fetches jobs every 12 hours by default. To trigger manual fetch:
1. Wait for the scheduled task to run
2. Or manually add jobs via Swagger UI
3. Or modify the cron expression in `application.properties`

## Database Access

### Using Docker
```bash
docker exec -it global-job-finder-mysql mysql -uroot -prootpassword

mysql> USE job_portal_db;
mysql> SHOW TABLES;
mysql> SELECT * FROM jobs LIMIT 10;
```

### Using MySQL Workbench
- Host: localhost
- Port: 3306
- Username: root
- Password: rootpassword
- Database: job_portal_db

## Testing the System

### 1. Test AI Service
```bash
curl -X POST "http://localhost:8000/summarize" \
  -H "Content-Type: application/json" \
  -d '{"text": "This is a sample job description for a software engineer position.", "sentence_count": 2}'
```

### 2. Test Backend Health
```bash
curl http://localhost:8080/actuator/health
```

### 3. Test Authentication
```bash
# Register
curl -X POST "http://localhost:8080/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "fullName": "Test User"}'

# Login
curl -X POST "http://localhost:8080/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

## Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clears database)
docker-compose down -v
```

## Next Steps
- Check the [Architecture Documentation](./ARCHITECTURE.md)
- View [UML Diagrams](./use-case-diagram.puml)
- Read [API Documentation](http://localhost:8080/swagger-ui.html) when services are running
