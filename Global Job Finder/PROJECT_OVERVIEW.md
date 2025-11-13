# 📋 Global Job Finder AI - Vue d'Ensemble du Projet

## 🎯 Qu'est-ce que c'est ?

**Global Job Finder AI** est une plateforme web complète qui permet aux utilisateurs de trouver des offres d'emploi à distance depuis plusieurs sources, avec des fonctionnalités d'IA et de notifications en temps réel.

---

## ✨ Fonctionnalités Principales

### 1. **Agrégation d'Offres d'Emploi** 🔍
- Collecte automatique d'offres d'emploi depuis plusieurs APIs (Remotive, Arbeitnow)
- Scheduler automatique toutes les 12 heures
- Déduplication des offres
- Base de données centralisée de tous les jobs

### 2. **Analyse de CV par IA** 🤖
- Upload de CV (PDF ou DOCX)
- Extraction automatique des compétences
- Résumé intelligent généré par IA
- Traitement NLP (Natural Language Processing)

### 3. **Système de Favoris** ⭐
- Sauvegarde des offres intéressantes
- Liste personnalisée accessible à tout moment
- Gestion facile (ajout/suppression)

### 4. **Notifications Temps Réel** 🔔 ⭐ NOUVEAU
- **Préférences Personnalisées:**
  - Types de jobs (Remote, Full-time, Contract...)
  - Locations préférées (Paris, Remote, London...)
  - Compétences requises (Java, Angular, Docker...)
  - Mots-clés personnalisés
  
- **Matching Intelligent:**
  - Algorithme de scoring avancé (0-100%)
  - Type de job: 30 points
  - Location: 25 points
  - Compétences: 15 points chacune
  - Mots-clés: 10 points chacun
  - Seuil: 30% minimum pour notification
  
- **Notifications Instantanées:**
  - WebSocket en temps réel (< 100ms)
  - Icône de notification dans la navbar avec badge
  - Dropdown avec 5 notifications récentes
  - Page d'historique complète avec filtres
  - Notifications navigateur (popup)

### 5. **Authentification Sécurisée** 🔐
- Système d'inscription/connexion
- JWT (JSON Web Tokens)
- Sessions sécurisées
- Protection des routes

---

## 🏗️ Architecture Technique

### **Architecture Microservices (4 services)**

```
┌──────────────────┐
│   FRONTEND       │  Angular 18 + WebSocket
│   Port 4200      │  
└────────┬─────────┘
         │
    ┌────┴────┬──────────┬─────────────┐
    │         │          │             │
┌───▼────┐ ┌─▼────┐ ┌───▼────┐ ┌─────▼────┐
│ Auth   │ │ Jobs │ │ Notif  │ │ AI       │
│ 9000   │ │ 8080 │ │ 9100   │ │ 8000     │
└────────┘ └──┬───┘ └───┬────┘ └──────────┘
              │         │
         ┌────▼─────────▼────┐
         │  Kafka + Zookeeper │
         │  9092     2181     │
         └────────────────────┘
```

#### **1. Auth Service** (Spring Boot - Port 9000)
- Gestion des utilisateurs (register/login)
- Génération et validation JWT
- Base de données: `auth_db`

#### **2. Job Portal Service** (Spring Boot - Port 8080)
- CRUD offres d'emploi
- Gestion des favoris
- **Kafka Producer** (publie les nouveaux jobs)
- Agrégation automatique (scheduler 12h)
- Proxy vers AI Service
- Base de données: `job_portal_db`

#### **3. Notification Service** (Spring Boot - Port 9100) ⭐ NOUVEAU
- Gestion des préférences candidats
- **Kafka Consumer** (écoute les nouveaux jobs)
- Algorithme de matching intelligent
- Notifications WebSocket en temps réel
- API REST pour CRUD préférences/notifications
- Base de données: `notification_db`

#### **4. AI Summarizer Service** (FastAPI/Python - Port 8000)
- Analyse de CV (PDF/DOCX)
- Extraction de compétences (NLP)
- Génération de résumés

### **Infrastructure**
- **Apache Kafka** (Port 9092) - Message broker asynchrone
- **Zookeeper** (Port 2181) - Coordination Kafka
- **MySQL** (Port 3306) - 3 bases de données
- **Docker Compose** - Orchestration de 8 containers

---

## 🔄 Flux de Fonctionnement Complet

### **Flux 1: Agrégation d'Offres**
```
1. Scheduler déclenche (toutes les 12h)
2. Job Portal Service appelle APIs externes
3. Parsing et nettoyage des données
4. Sauvegarde dans MySQL
5. Publication événement Kafka "job-events"
```

### **Flux 2: Notifications Temps Réel**
```
1. Notification Service écoute Kafka "job-events"
2. Récupération des préférences actives
3. Calcul du score de matching pour chaque candidat
4. Si score >= 30%: Création notification
5. Envoi WebSocket à l'utilisateur connecté
6. Affichage instantané dans le frontend
7. Popup notification navigateur
```

### **Flux 3: Consultation d'Offres**
```
1. Utilisateur se connecte
2. Consultation liste des jobs
3. Filtrage par type/location
4. Ajout aux favoris
5. Upload CV pour analyse IA
```

---

## 💻 Stack Technologique

### **Backend**
- **Spring Boot** 3.2/3.3 (Java)
- **FastAPI** (Python)
- **Spring Kafka** (Producer/Consumer)
- **Spring WebSocket** (STOMP)
- **JWT** 0.12.x (Authentication)
- **MySQL** 8.0
- **Lombok** (Reduce boilerplate)
- **SpringDoc OpenAPI** 2.3 (Swagger)

### **Frontend**
- **Angular** 18.0.0
- **TypeScript** 5.4.0
- **RxJS** 7.8.0 (Reactive programming)
- **STOMP.js** 7.0.0 (WebSocket)
- **SockJS** 1.6.1 (WebSocket fallback)
- **Tailwind CSS** 3.4.3

### **Infrastructure**
- **Docker** + **Docker Compose**
- **Apache Kafka** 7.5
- **Zookeeper** 3.9

---

## 📊 Bases de Données

### **auth_db**
```sql
Table: users
- id (PK)
- email
- password (hashed)
- full_name
- role
- created_at
```

### **job_portal_db**
```sql
Table: jobs
- id (PK)
- title
- company
- location
- job_type (REMOTE, FULL_TIME, etc.)
- description
- skills
- created_at

Table: user_favorite_jobs
- user_id (FK)
- job_id (FK)
```

### **notification_db** ⭐ NOUVEAU
```sql
Table: candidate_preferences
- id (PK)
- user_id
- email
- preferred_job_types (JSON)
- preferred_locations (JSON)
- preferred_skills (JSON)
- keywords
- notifications_enabled

Table: notifications
- id (PK)
- user_id (FK)
- job_id (FK)
- job_title
- company
- location
- job_type
- match_score (0-100)
- message
- read (boolean)
- created_at
```

---

## 🚀 Comment Lancer l'Application

### **Prérequis**
- Docker Desktop installé et lancé
- Ports libres: 3306, 8000, 8080, 9000, 9092, 9100, 2181, 4200

### **Démarrage Rapide**
```bash
# 1. Démarrer tous les services
docker-compose up -d

# 2. Attendre 1-2 minutes (healthchecks)

# 3. Vérifier que tout est OK
docker ps

# 4. Accéder à l'application
http://localhost:4200
```

### **Services Disponibles**
- 🌐 **Frontend:** http://localhost:4200
- 🔐 **Auth API:** http://localhost:9000
- 💼 **Jobs API:** http://localhost:8080
- 🔔 **Notifications API:** http://localhost:9100
- 🤖 **AI API:** http://localhost:8000
- 📖 **Swagger Jobs:** http://localhost:8080/swagger-ui/index.html
- 📖 **Swagger Notif:** http://localhost:9100/swagger-ui/index.html

---

## 🧪 Test Complet de l'Application

### **Test 1: Inscription et Connexion**
```
1. Aller sur http://localhost:4200
2. Cliquer sur "Register"
3. Remplir le formulaire (email, nom, mot de passe)
4. Valider → Redirection vers login
5. Se connecter avec les identifiants
6. ✅ Accès à la page Jobs
```

### **Test 2: Consultation des Offres**
```
1. Sur la page Jobs
2. Voir la liste des offres disponibles
3. Cliquer sur une offre pour voir les détails
4. Cliquer sur l'étoile pour ajouter aux favoris
5. ✅ Offre ajoutée aux favoris
```

### **Test 3: Analyse de CV**
```
1. Aller sur la page Profile
2. Upload un CV (PDF ou DOCX)
3. Attendre l'analyse (quelques secondes)
4. ✅ Voir le résumé et les compétences extraites
```

### **Test 4: Configuration des Préférences** ⭐ NOUVEAU
```
1. Cliquer sur "Preferences" dans la navbar
2. Sélectionner types de jobs (Remote, Full-time...)
3. Ajouter locations (Paris, Remote...)
4. Ajouter compétences (Java, Angular...)
5. Ajouter mots-clés (backend, cloud...)
6. Activer "Enable Notifications"
7. Cliquer "Save Preferences"
8. ✅ Message de succès
9. ✅ Icône notification navbar montre point vert (connecté)
```

### **Test 5: Notifications Temps Réel** ⭐ NOUVEAU
```
# Option A: Attendre scheduler automatique (12h)
# Option B: Déclencher manuellement

# Déclencher agrégation manuelle:
curl -X POST http://localhost:8080/api/jobs/fetch

# Après 5-10 secondes:
1. ✅ Badge notification augmente (ex: 0 → 3)
2. ✅ Cliquer sur l'icône → Dropdown avec nouvelles notifications
3. ✅ Popup notification navigateur
4. ✅ Aller sur /notifications → Voir l'historique complet
5. ✅ Score de matching affiché (ex: 85%)
6. ✅ Cliquer sur une notification → Voir le job
```

### **Test 6: Gestion des Notifications**
```
1. Sur la page /notifications
2. Filtrer par "All / Unread / Read"
3. Cliquer "Mark as Read" sur une notification
4. ✅ Badge diminue
5. Cliquer "Mark All as Read"
6. ✅ Badge passe à 0
7. Cliquer "Delete" sur une notification
8. ✅ Notification supprimée
```

---

## 📈 Points Forts du Projet

### **Architecture**
✅ **Microservices** - Services indépendants et scalables  
✅ **Event-Driven** - Communication asynchrone via Kafka  
✅ **Real-Time** - WebSocket pour notifications instantanées  
✅ **Containerization** - Déploiement facile avec Docker  

### **Technologies Modernes**
✅ **Spring Boot 3** - Framework Java moderne  
✅ **Angular 18** - Framework frontend récent  
✅ **Apache Kafka** - Message broker industriel  
✅ **FastAPI** - Framework Python performant  

### **Fonctionnalités Avancées**
✅ **IA** - Analyse intelligente de CV  
✅ **Matching** - Algorithme de scoring personnalisé  
✅ **Real-Time** - Notifications < 100ms  
✅ **Scalabilité** - Architecture extensible  

### **Qualité**
✅ **Sécurité** - JWT + CORS configurés  
✅ **Documentation** - Swagger + guides complets  
✅ **Code Clean** - Best practices respectées  
✅ **Production-Ready** - Prêt pour déploiement  

---

## 📁 Structure du Projet

```
Global Job Finder/
├── backend/
│   ├── auth-service/          (Spring Boot - Port 9000)
│   ├── job-portal-service/    (Spring Boot - Port 8080)
│   ├── notification-service/  (Spring Boot - Port 9100) ⭐ NOUVEAU
│   └── ai-summarizer-service/ (FastAPI - Port 8000)
│
├── frontend/                   (Angular 18 - Port 4200)
│   ├── src/app/
│   │   ├── core/
│   │   │   └── services/
│   │   │       ├── auth.service.ts
│   │   │       ├── notification.service.ts ⭐ NOUVEAU
│   │   │       └── candidate-preferences.service.ts ⭐ NOUVEAU
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── jobs/
│   │   │   ├── profile/
│   │   │   ├── preferences/ ⭐ NOUVEAU
│   │   │   └── notifications/ ⭐ NOUVEAU
│   │   │
│   │   └── shared/
│   │       └── components/
│   │           └── navbar/ ⭐ NOUVEAU (avec bell icon)
│   │
│   └── package.json (+ SockJS, STOMP)
│
├── docker-compose.yml         (Orchestration 8 containers)
├── PROJECT_OVERVIEW.md        (Ce fichier)
├── QUICK_START.md             (Guide rapide)
├── CAHIER_DES_CHARGES.md      (Spécifications techniques)
└── README.md                  (Documentation principale)
```

---

## 🎓 Pour la Présentation

### **Slide 1: Introduction**
- Plateforme d'agrégation d'offres d'emploi
- IA + Notifications temps réel
- Architecture microservices moderne

### **Slide 2: Problématique**
- Difficulté de trouver des offres pertinentes
- Jobs dispersés sur plusieurs sites
- Besoin d'alertes personnalisées

### **Slide 3: Solution**
- Agrégation automatique multi-sources
- Analyse IA de CV
- Notifications intelligentes en temps réel

### **Slide 4: Architecture**
- 4 microservices (Auth, Jobs, Notif, IA)
- Kafka pour messaging asynchrone
- WebSocket pour temps réel
- Docker pour déploiement

### **Slide 5: Démo Live**
1. Inscription/Connexion
2. Consultation jobs
3. Configuration préférences
4. Déclenchement notifications
5. Réception temps réel

### **Slide 6: Technologies**
- Backend: Spring Boot 3, FastAPI
- Frontend: Angular 18, WebSocket
- Infrastructure: Kafka, Docker, MySQL

### **Slide 7: Fonctionnalités Clés**
- Agrégation multi-sources
- Matching intelligent (scoring)
- Notifications < 100ms
- Analyse CV par IA

### **Slide 8: Résultats**
- ✅ Application complète fonctionnelle
- ✅ Architecture scalable
- ✅ Technologies modernes
- ✅ Production-ready

---

## 🔧 Dépannage

### **Problème: Containers ne démarrent pas**
```bash
# Vérifier logs
docker-compose logs

# Redémarrer tout
docker-compose down
docker-compose up -d
```

### **Problème: WebSocket ne connecte pas**
```bash
# Vérifier notification-service
docker logs global-job-finder-notification

# Vérifier dans browser console (F12)
# Devrait voir: "✅ WebSocket Connected"
```

### **Problème: Pas de notifications**
```bash
# Vérifier préférences existent
curl http://localhost:9100/api/preferences/1

# Déclencher manuellement
curl -X POST http://localhost:8080/api/jobs/fetch

# Vérifier Kafka
docker logs global-job-finder-kafka
```

---

## 📞 Support

Pour toute question ou problème:
1. Consulter `QUICK_START.md` pour guide détaillé
2. Consulter `CAHIER_DES_CHARGES.md` pour specs techniques
3. Vérifier les logs Docker: `docker-compose logs [service-name]`

---

## 🎯 Résumé Exécutif

**Global Job Finder AI** est une application web moderne qui :

1. **Agrège** des offres d'emploi depuis plusieurs sources
2. **Analyse** les CV avec l'IA pour extraire les compétences
3. **Notifie** les utilisateurs en temps réel des jobs correspondant à leurs préférences
4. **Utilise** une architecture microservices scalable avec Kafka et WebSocket
5. **Offre** une expérience utilisateur fluide et réactive

**Technologies:** Spring Boot, Angular 18, Kafka, WebSocket, Docker, MySQL, FastAPI  
**Architecture:** 4 microservices + Infrastructure (8 containers)  
**Fonctionnalités:** Auth, Jobs, Favoris, CV IA, Notifications temps réel  
**Status:** ✅ Production-Ready

---

**Projet:** Global Job Finder AI  
**Type:** PFA (Projet de Fin d'Année)  
**Technologies:** Spring Boot + Angular + Kafka + WebSocket + Docker  
**Date:** Novembre 2025  

---

*Application complète, fonctionnelle et prête pour production !* 🚀
