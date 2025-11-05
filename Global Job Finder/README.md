# 🌍 Global Job Finder AI

A simplified microservices system for finding and summarizing job opportunities using AI.

## 🏗️ Architecture

This project consists of 3 main components:

1. **backend/** - Services backend
   - **Job Portal Service** (Spring Boot 3.x)
     - JWT authentication with Spring Security
     - Job CRUD operations with JPA
     - Search, Filter, and Pagination
     - Scheduled task to fetch jobs from external APIs every 12 hours
     - REST client integration with AI service
     - MySQL database
   - **AI Summarizer Service** (Python FastAPI)
     - Lightweight NLP using Sumy (LSA algorithm)
     - Single endpoint: POST /summarize
     - No database required

2. **frontend/** - Angular 18 + Tailwind CSS
   - User authentication (Login/Register)
   - Job search with advanced filters
   - Job details modal with AI-generated summaries

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- (Optional) Java 17+, Node.js 18+, Python 3.11+ for local development

### Run with Docker
```bash
docker-compose up --build
```

### Access the Application
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8080
- **AI Service**: http://localhost:8000
- **Swagger UI**: http://localhost:8080/swagger-ui.html

## 📥 Manual Job Fetch (For Testing)

After starting the services, trigger job fetching manually:

```bash
# Trigger job fetch from both APIs
curl -X POST http://localhost:8080/api/admin/fetch-jobs

# Check how many jobs are in the database
curl http://localhost:8080/api/admin/job-count
```

The system will automatically fetch jobs every 12 hours, but you can use the manual trigger anytime for testing.

## 📊 External APIs Used
- **Remotive API**: https://remotive.com/api/remote-jobs
- **Arbeitnow API**: https://www.arbeitnow.com/api/job-board-api

## 🗂️ Project Structure
```
global-job-finder/
├── backend/                     # Services backend (Microservices)
│   ├── job-portal-service/      # Job Portal Service (Spring Boot)
│   │   ├── src/
│   │   ├── pom.xml
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   ├── ai-summarizer-service/   # AI Service (FastAPI)
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   └── README.md
├── frontend/                    # Angular application
├── docs/                        # Documentation & UML diagrams
├── docker-compose.yml           # Docker orchestration
├── start-project.ps1            # Script de démarrage
├── stop-project.ps1             # Script d'arrêt
├── DOCKER_GUIDE.md              # Guide Docker complet
└── README.md
```

## 🛠️ Development Setup

### Backend (Spring Boot)
```bash
cd backend/job-portal-service
./mvnw spring-boot:run
```

### AI Service (Python)
```bash
cd backend/ai-summarizer-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend (Angular)
```bash
cd frontend
npm install
ng serve
```

## 📚 Documentation
- API Documentation: Available via Swagger UI at `/swagger-ui.html`
- UML Diagrams: Located in `/docs` folder

## 🎓 Academic Project
This is an academic project demonstrating:
- Microservices architecture
- REST API design
- JWT authentication
- Scheduled tasks
- External API integration
- AI/NLP integration
- Docker containerization

## ✨ Nouvelles Fonctionnalités Modernes (Nov 2025)

### Interface Utilisateur Moderne
- ✅ **Login/Register Glassmorphism** - Design moderne avec fond animé, mode sombre, social login
- ✅ **Hero Section** - Barre de recherche améliorée avec filtres avancés
- ✅ **Cards de Jobs Redesignées** - Nouveau design avec badges, favoris, hover effects
- ✅ **Skeleton Loading** - Animation de chargement élégante
- ✅ **Mode Sombre** - Toggle dark/light mode avec sauvegarde
- ✅ **Animations Fluides** - Glassmorphism, fade-in, slide, shake, bounce

### Fonctionnalités Utilisateur
- ✅ **Système de Favoris** - Sauvegarder des jobs localement avec animation cœur
- ✅ **Filtres Avancés** - Salaire minimum, date de publication, remote
- ✅ **View Mode** - Toggle entre vue grille et liste
- ✅ **Badges Intelligents** - NEW (< 24h), HOT (populaire)
- ✅ **Remember Me** - Mémorisation email de connexion
- ✅ **Show/Hide Password** - Toggle visibilité mot de passe
- ✅ **Toast Notifications** - Système de notifications (préparé)

### Améliorations Techniques
- ✅ **Responsive Design** - Mobile-first avec breakpoints optimisés
- ✅ **Animations CSS** - Keyframes personnalisées (gradient, fade, shake, bounce)
- ✅ **LocalStorage** - Sauvegarde favoris, thème, email
- ✅ **Performance** - Lazy evaluation, conditional rendering

### Comment Tester les Nouvelles Fonctionnalités

1. **Démarrer le projet**:
```bash
docker-compose up --build -d
```

2. **Accéder à l'application**: http://localhost:4200

3. **Page Login** - Tester:
   - Toggle dark mode (🌙/☀️)
   - Show/Hide password (👁️/🙈)
   - Remember me checkbox
   - Validation en temps réel
   - Animations d'erreur (shake)
   - Social login buttons (UI seulement)

4. **Page Jobs** - Tester:
   - Hero section avec recherche améliorée
   - Filtres avancés (⚙️ bouton)
   - Toggle view mode (▤/☰)
   - Cliquer sur favoris ❤️ (sauvegardé localement)
   - Badges NEW et HOT sur certaines cartes
   - Hover effects sur les cartes
   - Skeleton loading au chargement
   - Dark mode synchronisé

## 📝 License
MIT License - Educational purposes
