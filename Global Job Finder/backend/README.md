# Backend Services - Global Job Finder

Ce dossier contient tous les services backend de l'application Global Job Finder.

## Structure

```
backend/
├── job-portal-service/           # Job Portal Service (Spring Boot)
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/globaljobfinder/
│   │       │       ├── controller/   # REST Controllers
│   │       │       ├── dto/          # Data Transfer Objects
│   │       │       ├── model/        # JPA Entities
│   │       │       ├── repository/   # Spring Data Repositories
│   │       │       ├── security/     # Security Configuration
│   │       │       └── service/      # Business Logic
│   │       └── resources/
│   │           └── application.properties
│   ├── pom.xml                   # Maven Configuration
│   ├── Dockerfile                # Spring Boot Dockerfile
│   └── .dockerignore
│
├── ai-summarizer-service/        # AI Service (Python FastAPI)
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
│
└── README.md                     # This file
```

## Services

### 1. Job Portal Service (Spring Boot)
**Port**: 8080

Service principal backend qui gère:
- 🔐 Authentification et autorisation (JWT)
- 💼 Gestion des offres d'emploi
- 🔍 Recherche et filtrage
- 📊 Intégration avec APIs externes (Remotive, Arbeitnow)
- 🗄️ Persistance des données (MySQL)

**Endpoints principaux**:
- `/api/auth/**` - Authentification
- `/api/jobs/**` - Gestion des jobs
- `/api/admin/**` - Administration
- `/actuator/**` - Monitoring

### 2. AI Summarizer Service (FastAPI)
**Port**: 8000

Service d'intelligence artificielle pour:
- 📝 Résumé automatique des descriptions de jobs
- 🔍 Extraction des points clés
- 🤖 Traitement du langage naturel (NLP)

**Endpoints**:
- `POST /summarize` - Générer un résumé
- `/docs` - Documentation Swagger

## Technologies

### Job Portal Service
- **Framework**: Spring Boot 3.x
- **Langage**: Java 17
- **Base de données**: MySQL 8.0
- **ORM**: Spring Data JPA / Hibernate
- **Sécurité**: Spring Security + JWT
- **Build**: Maven

### AI Summarizer Service
- **Framework**: FastAPI
- **Langage**: Python 3.11
- **NLP**: NLTK
- **Server**: Uvicorn

## Configuration

### Variables d'environnement (Job Portal Service)
```bash
SPRING_DATASOURCE_URL=jdbc:mysql://mysql-db:3306/job_portal_db
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=rootpassword
AI_SERVICE_URL=http://ai-summarizer-service:8000
```

## Développement Local

### Job Portal Service
```bash
cd backend/job-portal-service
./mvnw spring-boot:run
```

### AI Summarizer Service
```bash
cd backend/ai-summarizer-service
pip install -r requirements.txt
uvicorn main:app --reload
```

## Build Docker

### Depuis la racine du projet
```bash
docker-compose up --build
```

### Service individuel
```bash
# Job Portal Service
docker build -t job-portal-service ./backend/job-portal-service

# AI Service
docker build -t ai-summarizer-service ./backend/ai-summarizer-service
```

## API Documentation

### Job Portal Service
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

### AI Service
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Sécurité

### Endpoints Publics (pas d'authentification requise)
- `/api/auth/**` - Inscription et connexion
- `/api/jobs/**` - Recherche de jobs
- `/actuator/**` - Health checks
- `/swagger-ui/**` - Documentation

### Endpoints Protégés (JWT requis)
- Tout autre endpoint

### CORS
Le backend autorise les requêtes depuis:
- `http://localhost:4200` (Frontend Angular)

## Monitoring

### Health Check
```bash
curl http://localhost:8080/actuator/health
```

Réponse attendue:
```json
{"status":"UP"}
```

## Logs

### Voir les logs en temps réel
```bash
# Job Portal Service
docker logs -f global-job-finder-backend

# AI Service
docker logs -f global-job-finder-ai
```

## Tests

### Job Portal Service
```bash
cd backend
./mvnw test
```

## Troubleshooting

### Le backend ne démarre pas
1. Vérifier que MySQL est healthy: `docker-compose ps`
2. Vérifier les logs: `docker logs global-job-finder-backend`
3. Vérifier la connexion DB dans `application.properties`

### Les jobs ne s'affichent pas
1. Vérifier que l'API répond: `curl http://localhost:8080/api/jobs/search`
2. Vérifier le SecurityConfig autorise `/api/jobs/**`
3. Vérifier les logs pour les erreurs de fetching

### L'AI service ne répond pas
1. Vérifier le service: `curl http://localhost:8000/`
2. Vérifier les logs: `docker logs global-job-finder-ai`
3. Vérifier que NLTK data est téléchargée

## Intégration Continue

Les services sont automatiquement construits et testés via Docker Compose.

## Maintenance

### Mise à jour des dépendances
```bash
# Maven
./mvnw versions:display-dependency-updates

# Python
pip list --outdated
```

### Nettoyage
```bash
# Maven
cd backend/job-portal-service
./mvnw clean

# Docker
docker-compose down -v
```
