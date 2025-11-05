# 📋 CAHIER DES CHARGES - GLOBAL JOB FINDER AI

**Version** : 1.0  
**Date** : Novembre 2025  
**Auteur** : Anouar Mountade

---

## 📑 TABLE DES MATIÈRES

1. [Présentation du Projet](#1-présentation-du-projet)
2. [Objectifs](#2-objectifs)
3. [Technologies](#3-technologies)
4. [Architecture](#4-architecture)
5. [Fonctionnalités](#5-fonctionnalités)
6. [Base de Données](#6-base-de-données)
7. [APIs](#7-apis)
8. [Sécurité](#8-sécurité)
9. [Déploiement](#9-déploiement)

---

## 1. PRÉSENTATION DU PROJET

### 1.1 Contexte

**Global Job Finder AI** est une plateforme intelligente de recherche d'emploi qui utilise l'intelligence artificielle pour :
- Agréger automatiquement des offres d'emploi multiples sources
- Analyser les CV avec l'IA
- Pré-remplir les profils utilisateurs
- Résumer les descriptions d'emploi
- Faciliter le processus de candidature

### 1.2 Public Cible

- Chercheurs d'emploi (Développeurs, Ingénieurs IT)
- Jeunes diplômés
- Professionnels en reconversion
- Freelances

### 1.3 Valeur Ajoutée

✅ **Gain de temps** : Agrégation automatique d'offres  
✅ **Intelligence artificielle** : Analyse CV et matching  
✅ **Personnalisation** : Recommandations basées sur le profil  
✅ **Simplicité** : Interface moderne et intuitive  
✅ **Centralisation** : Une seule plateforme

---

## 2. OBJECTIFS

### 2.1 Objectifs Principaux

1. **Agrégation d'Offres**
   - Collecte automatique toutes les 12 heures
   - Sources : Remotive, ArbeitNow
   - Couverture internationale

2. **Intelligence Artificielle**
   - Analyse automatique des CV (PDF/DOCX)
   - Extraction de compétences et expériences
   - Résumé des descriptions d'emploi

3. **Expérience Utilisateur**
   - Interface moderne et responsive
   - Dark mode / Light mode
   - Navigation fluide

4. **Sécurité**
   - Authentification JWT
   - Protection des données
   - Chiffrement BCrypt

### 2.2 KPIs

- Utilisateurs actifs : **>1000 en 6 mois**
- Taux de conversion : **>40%**
- Temps de recherche : **<10 minutes**
- Satisfaction : **>4.5/5**
- Uptime : **>99.5%**

---

## 3. TECHNOLOGIES

### 3.1 Frontend

| Technologie | Version | Usage |
|------------|---------|-------|
| **Angular** | 17.3.0 | Framework SPA |
| **TypeScript** | 5.4 | Langage |
| **Tailwind CSS** | 3.4.1 | Styling |
| **RxJS** | 7.8 | Réactivité |
| **HttpClient** | - | Requêtes HTTP |

**Composants Clés** :
- Standalone Components (sans NgModules)
- Control Flow (@if, @for)
- Signals pour la réactivité
- Lazy loading des routes

### 3.2 Backend - Job Portal Service

| Technologie | Version | Usage |
|------------|---------|-------|
| **Spring Boot** | 3.2.0 | Framework Backend |
| **Java** | 17 LTS | Langage |
| **Maven** | 3.9+ | Build |
| **MySQL** | 8.0 | Base de données |
| **Hibernate** | 6.3 | ORM |
| **JWT** | - | Authentification |
| **BCrypt** | - | Hash mots de passe |
| **SpringDoc OpenAPI** | 2.x | Documentation |

**Modules Spring** :
- Spring Web (REST)
- Spring Data JPA
- Spring Security
- Spring Validation
- Spring Scheduler

### 3.3 Backend - AI Summarizer Service

| Technologie | Version | Usage |
|------------|---------|-------|
| **FastAPI** | 0.109.0 | Framework Python |
| **Python** | 3.11 | Langage |
| **Sumy** | 0.11.0 | Résumé automatique |
| **NLTK** | 3.8.1 | NLP |
| **PyMuPDF** | 1.23.8 | Parsing PDF |
| **python-docx** | 0.8.11 | Parsing DOCX |
| **spaCy** | 3.7.2 | NLP avancé |
| **Pydantic** | 2.5.3 | Validation |
| **python-multipart** | 0.0.6 | Upload fichiers |

### 3.4 Infrastructure

| Technologie | Version | Usage |
|------------|---------|-------|
| **Docker** | 24.x | Conteneurisation |
| **Docker Compose** | 2.x | Orchestration |
| **MySQL** | 8.0 | SGBD |
| **Nginx** | (futur) | Reverse proxy |

---

## 4. ARCHITECTURE

### 4.1 Vue d'Ensemble

```
┌─────────────────────────────────────┐
│      FRONTEND (Angular 17)          │
│  Port: 4200                         │
│  - Components                       │
│  - Services                         │
│  - Guards                           │
└─────────────────────────────────────┘
              │ HTTP REST
              ▼
┌─────────────────────────────────────┐
│   JOB PORTAL SERVICE (Spring Boot)  │
│  Port: 8080                         │
│  - Controllers                      │
│  - Services                         │
│  - Repositories                     │
│  - Security (JWT)                   │
│  - Scheduler (Cron 12h)             │
└─────────────────────────────────────┘
       │            │
       │            │ HTTP
       │            ▼
       │   ┌─────────────────────────┐
       │   │  EXTERNAL APIs          │
       │   │  - Remotive             │
       │   │  - ArbeitNow            │
       │   └─────────────────────────┘
       │
       │ HTTP
       ▼
┌─────────────────────────────────────┐
│  AI SUMMARIZER (FastAPI)            │
│  Port: 8000                         │
│  - NLP Analysis                     │
│  - CV Parsing                       │
│  - Text Summary                     │
└─────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│    DATABASE (MySQL 8.0)             │
│  Port: 3306                         │
│  - users                            │
│  - jobs                             │
│  - user_favorite_jobs               │
└─────────────────────────────────────┘
```

### 4.2 Patterns

- **Frontend** : SPA, Reactive Programming, Lazy Loading
- **Backend** : Layered Architecture (Controller → Service → Repository)
- **Microservices** : Communication REST, Indépendance des services
- **Sécurité** : JWT Stateless, CORS, BCrypt

---

## 5. FONCTIONNALITÉS

### 5.1 Authentification

#### F1.1 - Inscription
- Formulaire : Nom, Email, Password, Confirmation
- Validation email + mot de passe (min 6 caractères)
- Hash BCrypt du mot de passe
- Génération token JWT
- Redirection vers /jobs

**Endpoint** :
```
POST /api/auth/register
Body: {fullName, email, password}
Response: {token, email, fullName, role}
```

#### F1.2 - Connexion
- Formulaire : Email, Password
- Option "Se souvenir de moi"
- Validation identifiants
- Token JWT valide 24h
- Stockage localStorage

**Endpoint** :
```
POST /api/auth/login
Body: {email, password}
Response: {token, email, fullName, role}
```

### 5.2 Offres d'Emploi

#### F2.1 - Liste des Offres
- Affichage grille responsive
- Pagination (12 offres/page)
- Tri par date de création
- Dark mode / Light mode
- Affichage : Titre, Entreprise, Localisation, Type, Tags

**Endpoint** :
```
GET /api/jobs/search?page=0&size=12&sortBy=createdAt&sortDir=DESC
Response: {content[], totalPages, totalElements, currentPage}
```

#### F2.2 - Recherche Avancée
- Filtre mot-clé (titre/description)
- Filtre localisation
- Filtre type (FULL_TIME, PART_TIME, CONTRACT, REMOTE)
- Bouton "Effacer filtres"

**Endpoint** :
```
GET /api/jobs/search?keyword=python&location=paris&jobType=FULL_TIME
```

#### F2.3 - Détails + Résumé IA
- Modal avec description complète
- **Résumé IA automatique** (3-4 lignes)
- Tags compétences
- Bouton "Postuler" (externe)
- Bouton "Ajouter aux favoris"

**Endpoints** :
```
GET /api/jobs/{id}
GET /api/jobs/{id}/summarize
Response: {summary: "Résumé 3-4 lignes..."}
```

### 5.3 Favoris

#### F3.1 - Gestion Favoris
- Icône cœur sur chaque offre
- Toggle ajouter/retirer
- Sauvegarde localStorage
- Compteur dans header

#### F3.2 - Page Favoris
- Route : `/favorites`
- Liste des offres favorites
- Possibilité de retirer
- Modal pour détails

### 5.4 Profil Utilisateur

#### F4.1 - Profil
- Formulaire complet :
  - Nom, Email, Téléphone
  - Localisation, Titre professionnel
  - Compétences, Expérience, Formation, Entreprises
- Sauvegarde localStorage
- Validation (nom + email requis)
- Messages succès/erreur

#### F4.2 - Analyse CV par IA ⭐
- Upload fichier (PDF, DOCX, max 10MB)
- **Analyse IA automatique** :
  - Extraction compétences (Python, Java, React, Docker...)
  - Extraction entreprises
  - Résumé d'expérience
- **Affichage résultats** :
  - Badges pour compétences
  - Liste entreprises
- **Pré-remplissage automatique** du formulaire

**Endpoint** :
```
POST /api/cv/parse
Content-Type: multipart/form-data
Body: file (PDF/DOCX)
Response: {
  skills: ["Python", "React", "Docker"],
  companies: ["TechCorp", "StartupXYZ"],
  experience_summary: "...",
  education: "Master Informatique",
  total_years: 5
}
```

### 5.5 Fonctionnalités Transverses

- **Dark Mode** : Toggle 🌙/☀️, persistance localStorage
- **Responsive** : Mobile, Tablet, Desktop
- **Loading States** : Spinners, skeleton loaders
- **Error Handling** : Messages clairs, retry logic

---

## 6. BASE DE DONNÉES

### 6.1 Schéma MySQL

#### Table `users`
```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);
```

#### Table `jobs`
```sql
CREATE TABLE jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    company VARCHAR(255),
    location VARCHAR(255),
    job_type ENUM('FULL_TIME', 'PART_TIME', 'CONTRACT', 'REMOTE'),
    description TEXT,
    salary VARCHAR(100),
    tags JSON,
    url VARCHAR(1000),
    source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created (created_at),
    INDEX idx_location (location),
    INDEX idx_job_type (job_type),
    FULLTEXT idx_search (title, description, company)
);
```

#### Table `user_favorite_jobs` (Many-to-Many)
```sql
CREATE TABLE user_favorite_jobs (
    user_id BIGINT NOT NULL,
    job_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, job_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);
```

---

## 7. APIs

### 7.1 Endpoints Backend (Spring Boot)

#### Authentification
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/auth/register` | Inscription | Non |
| POST | `/api/auth/login` | Connexion | Non |
| GET | `/api/auth/health` | Health check | Non |

#### Jobs
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| GET | `/api/jobs/search` | Liste + recherche | Non |
| GET | `/api/jobs/{id}` | Détails d'une offre | Non |
| GET | `/api/jobs/{id}/summarize` | Résumé IA | Non |

#### CV
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| POST | `/api/cv/parse` | Analyse CV | Non |
| GET | `/api/cv/health` | Health check | Non |

### 7.2 Endpoints AI Service (FastAPI)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/` | Health check |
| POST | `/summarize` | Résumé de texte |
| POST | `/parse-cv` | Analyse CV |

### 7.3 APIs Externes

#### Remotive API
```
GET https://remotive.com/api/remote-jobs
Response: {jobs: [{...}]}
```

#### ArbeitNow API
```
GET https://www.arbeitnow.com/api/job-board-api
Response: {data: [{...}]}
```

---

## 8. SÉCURITÉ

### 8.1 Authentification

- **JWT (JSON Web Token)** : Stateless authentication
- **Token durée** : 24 heures
- **Algorithme** : HS256
- **Secret** : Configuré dans `application.properties`

### 8.2 Mots de Passe

- **Hash** : BCrypt avec salt
- **Minimum** : 6 caractères
- **Stockage** : Hash uniquement, jamais en clair

### 8.3 CORS

- **Origine autorisée** : `http://localhost:4200`
- **Méthodes** : GET, POST, PUT, DELETE, OPTIONS
- **Headers** : Tous autorisés
- **Credentials** : true

### 8.4 Endpoints Publics

- `/api/auth/**` : Authentification
- `/api/jobs/**` : Offres d'emploi
- `/api/cv/**` : Analyse CV
- `/swagger-ui/**` : Documentation
- `/actuator/health` : Health check

### 8.5 Protection

- **Spring Security** : Configuration globale
- **JWT Filter** : Validation token sur routes protégées
- **Auth Guard** : Protection routes Angular

---

## 9. DÉPLOIEMENT

### 9.1 Docker Compose

**Services** :
```yaml
services:
  mysql-db:
    image: mysql:8.0
    ports: ["3306:3306"]
    
  ai-summarizer-service:
    build: ./backend/ai-summarizer-service
    ports: ["8000:8000"]
    
  job-portal-service:
    build: ./backend/job-portal-service
    ports: ["8080:8080"]
    depends_on: [mysql-db, ai-summarizer-service]
    
  frontend:
    build: ./frontend
    ports: ["4200:4200"]
```

### 9.2 Variables d'Environnement

**Backend** :
```
SPRING_DATASOURCE_URL=jdbc:mysql://mysql-db:3306/job_portal_db
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=rootpassword
AI_SERVICE_URL=http://ai-summarizer-service:8000
JWT_SECRET=...
```

**Frontend** :
```
API_URL=http://localhost:8080
```

### 9.3 Commandes

```bash
# Lancer tous les services
docker-compose up --build -d

# Arrêter tous les services
docker-compose down

# Voir les logs
docker logs global-job-finder-backend
docker logs global-job-finder-ai
docker logs global-job-finder-frontend

# Rebuild un service
docker-compose up --build -d [service-name]
```

### 9.4 URLs

- **Frontend** : http://localhost:4200
- **Backend** : http://localhost:8080
- **AI Service** : http://localhost:8000
- **Swagger UI** : http://localhost:8080/swagger-ui.html
- **MySQL** : localhost:3306

---

## 10. ÉVOLUTIONS FUTURES

### Phase 2 (V2)

1. **Matching Intelligent CV ↔ Offres** 🎯
   - Score de compatibilité 0-100%
   - Tri automatique par pertinence

2. **Génération Lettre de Motivation** ✍️
   - IA génère lettre personnalisée
   - Basée sur CV + offre

3. **Recommandations Compétences** 💡
   - Quelles compétences apprendre
   - Analyse du marché

### Phase 3 (V3)

4. **Chatbot IA** 💬
5. **Alertes Intelligentes** 🔔
6. **Tendances Marché** 📊
7. **Scoring Profil** ⭐

---

## 11. GLOSSAIRE

| Terme | Définition |
|-------|------------|
| **JWT** | JSON Web Token - Standard d'authentification |
| **SPA** | Single Page Application |
| **ORM** | Object-Relational Mapping |
| **CORS** | Cross-Origin Resource Sharing |
| **NLP** | Natural Language Processing |
| **BCrypt** | Algorithme de hash pour mots de passe |
| **REST** | Representational State Transfer |
| **API** | Application Programming Interface |

---

**Fin du Cahier des Charges**

---

*Document vivant - Mis à jour régulièrement*
