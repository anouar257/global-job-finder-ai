# Quick Reference Guide

## 🚀 Essential Commands

### Start the Application
```bash
# From project root
docker-compose up --build
```

### Stop the Application
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f job-portal-service
docker-compose logs -f ai-summarizer-service
docker-compose logs -f frontend
docker-compose logs -f mysql-db
```

### Restart a Service
```bash
docker-compose restart job-portal-service
docker-compose restart ai-summarizer-service
docker-compose restart frontend
```

### Rebuild Specific Service
```bash
docker-compose up -d --build job-portal-service
docker-compose up -d --build ai-summarizer-service
docker-compose up -d --build frontend
```

## 🔗 Access URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:4200 | Angular application |
| Backend API | http://localhost:8080 | Spring Boot REST API |
| AI Service | http://localhost:8000 | FastAPI service |
| Swagger UI | http://localhost:8080/swagger-ui.html | Backend API docs |
| FastAPI Docs | http://localhost:8000/docs | AI service docs |
| Health Check | http://localhost:8080/actuator/health | Backend health |

## 🗄️ Database Access

### Docker Exec
```bash
docker exec -it global-job-finder-mysql mysql -uroot -prootpassword

# Inside MySQL
USE job_portal_db;
SHOW TABLES;
SELECT COUNT(*) FROM jobs;
SELECT * FROM users;
```

### Connection Details
- **Host**: localhost
- **Port**: 3306
- **Username**: root
- **Password**: rootpassword
- **Database**: job_portal_db

## 🧪 Testing Commands

### Test Backend Health
```bash
curl http://localhost:8080/actuator/health
```

### Test AI Service
```bash
curl -X POST "http://localhost:8000/summarize" \
  -H "Content-Type: application/json" \
  -d '{"text": "Sample job description text.", "sentence_count": 2}'
```

### Register User
```bash
curl -X POST "http://localhost:8080/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","fullName":"Test User"}'
```

### Login
```bash
curl -X POST "http://localhost:8080/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Find process using port (Windows)
netstat -ano | findstr :8080
netstat -ano | findstr :4200
netstat -ano | findstr :3306

# Kill process
taskkill /PID <process-id> /F
```

### Container Won't Start
```bash
# Check container status
docker ps -a

# View container logs
docker logs <container-name>

# Remove and recreate
docker-compose down
docker-compose up --build
```

### Database Connection Failed
```bash
# Check MySQL is running
docker ps | findstr mysql

# Restart MySQL
docker-compose restart mysql-db

# Wait for health check
docker-compose ps
```

### Clear Everything and Start Fresh
```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images
docker-compose down --rmi all -v

# Rebuild from scratch
docker-compose up --build
```

## 📦 Development Mode

### Backend Only
```bash
cd job-portal-service
./mvnw spring-boot:run
```

### AI Service Only
```bash
cd ai-summarizer-service
pip install -r requirements.txt
python -c "import nltk; nltk.download('punkt')"
uvicorn main:app --reload --port 8000
```

### Frontend Only
```bash
cd frontend
npm install
ng serve
```

## 🔧 Configuration Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Container orchestration |
| `job-portal-service/src/main/resources/application.properties` | Backend config |
| `frontend/src/environments/environment.ts` | Frontend config |
| `ai-summarizer-service/requirements.txt` | Python dependencies |

## 📊 Useful Docker Commands

```bash
# List running containers
docker ps

# List all containers
docker ps -a

# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# View resource usage
docker stats

# Inspect network
docker network inspect global-job-finder_job-finder-network
```

## 🎯 First-Time Setup Checklist

- [ ] Docker Desktop installed and running
- [ ] Navigate to project directory
- [ ] Run `docker-compose up --build`
- [ ] Wait 2-3 minutes for all services to start
- [ ] Open http://localhost:4200
- [ ] Create account (Sign up)
- [ ] Search for jobs
- [ ] View job details with AI summary

## 📝 Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution**: Wait for MySQL health check to pass (~30 seconds)

### Issue: "No jobs found"
**Solution**: Wait for scheduled task or manually trigger job fetch

### Issue: "AI summary unavailable"
**Solution**: Check if AI service is running: `docker ps | findstr ai`

### Issue: "Port 3306 already in use"
**Solution**: Stop local MySQL or change port in docker-compose.yml

### Issue: "Frontend shows blank page"
**Solution**: Clear browser cache and reload

## 🔐 Default Credentials

### First User (Create via Register)
- Email: your-email@example.com
- Password: minimum 6 characters
- Role: USER (automatic)

### Database
- Username: root
- Password: rootpassword

### JWT Token
- Expiration: 24 hours
- Stored in: localStorage

## 📚 Documentation Quick Links

- [README.md](./README.md) - Project overview
- [SETUP_GUIDE.md](./docs/SETUP_GUIDE.md) - Detailed setup
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) - System design
- [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) - API reference
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Complete summary

## 💡 Pro Tips

1. **Monitor logs in real-time**: `docker-compose logs -f`
2. **Rebuild only changed service**: `docker-compose up -d --build <service-name>`
3. **Access swagger**: http://localhost:8080/swagger-ui.html for API testing
4. **Check health**: http://localhost:8080/actuator/health before troubleshooting
5. **Database inspection**: Use MySQL Workbench for visual database management

---
**Need Help?** Check the full documentation in the `/docs` folder!
