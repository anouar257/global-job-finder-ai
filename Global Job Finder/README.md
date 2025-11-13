# 🌍 Global Job Finder AI

Plateforme moderne de recherche d'emploi avec authentification centralisée, analyse de CV par IA, et architecture microservices.

## 🏗️ Architecture Microservices

Ce projet utilise une architecture microservices moderne avec 4 services principaux :

### **1. Auth Service** 🔐 (Port 9000)
- Authentification centralisée JWT
- Register & Login utilisateurs
- Access + Refresh tokens
- BCrypt password hashing
- Role-based authorization (USER/ADMIN)
- Validation de tokens
- Base de données: `auth_db` (users)

### **2. Job Portal Service** 💼 (Port 8080)
- CRUD des offres d'emploi
- Recherche, filtres, pagination
- Upload et analyse de CV
- Intégration APIs externes (Remotive, Arbeitnow)
- Scheduler automatique (jobs fetch toutes les 12h)
- Base de données: `job_portal_db` (jobs)

### **3. AI Summarizer Service** 🤖 (Port 8000)
- Analyse de CV (PDF/DOCX)
- Extraction de compétences
- Extraction d'entreprises
- Résumé d'expérience
- Technologies: spaCy, PyMuPDF, python-docx

### **4. Frontend** 🌐 (Port 4200)
- Angular 17+ standalone components
- Authentification via Auth Service
- Interface moderne glassmorphism
- Dark mode
- Upload et analyse de CV
- Gestion de profil utilisateur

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
- **Auth Service**: http://localhost:9000 | Swagger: http://localhost:9000/swagger-ui.html
- **Job Service**: http://localhost:8080 | Swagger: http://localhost:8080/swagger-ui/index.html
- **AI Service**: http://localhost:8000 | Docs: http://localhost:8000/docs
- **MySQL**: localhost:3306 (auth_db, job_portal_db)

## 🧪 Tests Rapides

### Test Authentification
```bash
# Register
curl -X POST http://localhost:9000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"test123"}'

# Login
curl -X POST http://localhost:9000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Test Jobs
```bash
# Fetch jobs manuellement
curl -X POST http://localhost:8080/api/admin/fetch-jobs

# Vérifier le nombre de jobs
curl http://localhost:8080/api/admin/job-count

# Rechercher des jobs
curl http://localhost:8080/api/jobs/search
```

Le système récupère automatiquement des jobs toutes les 12 heures.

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
