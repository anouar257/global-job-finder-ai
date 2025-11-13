# 🔔 Notification Service - Real-time Job Matching

Service de notifications en temps réel utilisant **Apache Kafka** et **WebSocket** pour alerter les candidats quand de nouvelles offres d'emploi correspondent à leurs préférences.

## 🎯 Fonctionnalités

### 1. **Préférences Candidats**
- Type de poste (Full-time, Remote, Contract, etc.)
- Localisation préférée
- Compétences recherchées (Java, Python, React, etc.)
- Mots-clés personnalisés
- Activation/désactivation des notifications

### 2. **Matching Automatique**
- Algorithme de matching intelligent
- Score basé sur :
  - Type de poste (30 points)
  - Localisation (25 points)
  - Compétences (15 points/compétence)
  - Mots-clés (10 points/mot-clé)
- Seuil de matching : >= 30 points

### 3. **Notifications Temps Réel**
- **WebSocket** : Notifications instantanées dans le navigateur
- **Kafka** : Communication asynchrone entre microservices
- Historique des notifications
- Compteur non lus

## 🏗️ Architecture

```
NEW JOB CREATED
     │
     ▼
Job Portal Service
     │ (Kafka Producer)
     ▼
 KAFKA BROKER
  Topic: job-events
     │
     ▼
Notification Service
     │ (Kafka Consumer)
     ├─► Job Matching Engine
     ├─► Save to DB (notifications table)
     └─► WebSocket Push → Frontend
```

## 📡 API Endpoints

### Préférences
- `POST /api/preferences` - Créer/modifier les préférences
- `GET /api/preferences/{userId}` - Obtenir les préférences
- `PUT /api/preferences/{userId}/notifications?enabled=true` - Activer/désactiver
- `DELETE /api/preferences/{userId}` - Supprimer les préférences

### Notifications
- `GET /api/notifications/user/{userId}` - Liste paginée
- `GET /api/notifications/user/{userId}/unread` - Notifications non lues
- `GET /api/notifications/user/{userId}/unread-count` - Compteur
- `PUT /api/notifications/{id}/read` - Marquer comme lu
- `PUT /api/notifications/user/{userId}/read-all` - Tout marquer comme lu
- `DELETE /api/notifications/{id}` - Supprimer

### WebSocket
- **Endpoint** : `/ws`
- **Topic** : `/topic/notifications/{userId}`

## 🚀 Configuration

### Variables d'environnement

```properties
# Database
DB_HOST=mysql-db
DB_NAME=notification_db
DB_USER=root
DB_PASSWORD=rootpassword

# Kafka
KAFKA_BOOTSTRAP_SERVERS=kafka:9092

# Security
JWT_SECRET=***
```

## 💡 Exemples d'utilisation

### 1. Créer des préférences

```bash
POST /api/preferences
{
  "userId": 1,
  "email": "user@example.com",
  "preferredJobTypes": ["FULL_TIME", "REMOTE"],
  "preferredLocations": ["Paris", "Remote", "France"],
  "preferredSkills": ["Java", "Spring Boot", "Kafka"],
  "keywords": "microservices, backend, API",
  "notificationsEnabled": true
}
```

### 2. Recevoir notifications WebSocket (Frontend)

```typescript
import * as SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

const socket = new SockJS('http://localhost:9100/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, () => {
  stompClient.subscribe(`/topic/notifications/${userId}`, (notification) => {
    const notif = JSON.parse(notification.body);
    showNotification(notif);
  });
});
```

## 🔥 Algorithme de Matching

Le matching se fait sur plusieurs critères avec un système de points :

1. **Type de poste** (30 pts) - Match exact requis
2. **Localisation** (25 pts) - Contient la localisation préférée  
3. **Compétences** (15 pts/skill) - Trouvée dans tags ou description
4. **Mots-clés** (10 pts/keyword) - Trouvé dans titre ou description

**Seuil minimum** : 30 points pour déclencher une notification

## 📊 Base de Données

### Table `candidate_preferences`
```sql
- id, user_id, email
- preferred_job_types (table séparée)
- preferred_locations (table séparée)
- preferred_skills (table séparée)
- keywords, notifications_enabled
- created_at, updated_at
```

### Table `notifications`
```sql
- id, user_id, job_id
- title, message, job_title, company, location
- type (JOB_MATCH, SYSTEM, REMINDER)
- is_read, created_at, read_at
```

## 🛠️ Technologies

- **Spring Boot 3.2.0**
- **Spring Kafka** - Consumer/Producer
- **WebSocket** - Notifications temps réel
- **MySQL 8.0** - Persistance
- **Kafka** - Message broker
- **Docker** - Conteneurisation

## 📝 Logs

Le service log toutes les étapes importantes :
- Réception d'événements Kafka
- Matching jobs/préférences
- Envoi de notifications WebSocket
- Erreurs de traitement

```
INFO  - Received job event from Kafka: jobId=123, title=Senior Java Developer
DEBUG - Job type match for userId 5: FULL_TIME
DEBUG - Location match for userId 5: Paris
DEBUG - Skill match for userId 5: Java
DEBUG - Match score for userId 5 and job 123: 60 - Match: true
INFO  - Created notification for userId: 5, jobId: 123
INFO  - Sent real-time notification to user 5 via WebSocket
```

## 🔒 Sécurité

- Toutes les API sont publiques pour simplifier (ajouter JWT si nécessaire)
- CORS configuré pour `http://localhost:4200`
- Validation des données avec `@Valid`
- Protection SQL injection (JPA/Hibernate)

## 🐳 Docker

```bash
# Build et lancer
docker-compose up --build -d notification-service

# Voir les logs
docker logs -f global-job-finder-notification

# Vérifier la santé
curl http://localhost:9100/actuator/health
```

## 📈 Performance

- **Kafka** : Traitement asynchrone, pas de blocage
- **WebSocket** : Push instantané, pas de polling
- **Index DB** : Sur user_id pour requêtes rapides
- **Score > 30** : Évite notifications non pertinentes

## 🎯 Prochaines améliorations

- Machine Learning pour améliorer le matching
- Notifications email/SMS
- Préférences de fréquence (instant, daily digest, weekly)
- Analytics sur les notifications (taux d'ouverture, clics)
