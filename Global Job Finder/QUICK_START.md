# 🚀 Quick Start - Global Job Finder AI avec Kafka

## Démarrage Rapide (2 minutes)

### 1. Lancer Tous les Services

```powershell
# Utiliser le script PowerShell
.\start-with-kafka.ps1

# OU manuellement
docker-compose up --build -d
```

### 2. Vérifier que Tout Fonctionne

```bash
# Ouvrir dans le navigateur
http://localhost:4200

# Vérifier les services
curl http://localhost:8080/actuator/health
curl http://localhost:9100/actuator/health
```

### 3. Tester les Notifications

#### Étape 1: Créer des Préférences

```bash
curl -X POST http://localhost:9100/api/preferences \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "email": "test@example.com",
    "preferredJobTypes": ["FULL_TIME", "REMOTE"],
    "preferredLocations": ["Paris", "Remote"],
    "preferredSkills": ["Java", "Python", "React"],
    "keywords": "backend, developer",
    "notificationsEnabled": true
  }'
```

#### Étape 2: Déclencher l'Agrégation de Jobs

```bash
# Déclencher manuellement
curl -X POST http://localhost:8080/api/jobs/fetch

# OU attendre le scheduler automatique (toutes les 12h)
```

#### Étape 3: Voir les Notifications

```bash
# Obtenir toutes les notifications
curl http://localhost:9100/api/notifications/user/1

# Compter les non lues
curl http://localhost:9100/api/notifications/user/1/unread-count
```

### 4. Voir les Logs en Temps Réel

```bash
# Notification Service
docker logs -f global-job-finder-notification

# Job Portal Service (pour voir les événements Kafka)
docker logs -f global-job-finder-backend

# Kafka
docker logs -f global-job-finder-kafka
```

---

## 🎯 Endpoints Principaux

### Notification Service (9100)

```bash
# Préférences
POST   /api/preferences                    # Créer/modifier
GET    /api/preferences/{userId}           # Consulter
PUT    /api/preferences/{userId}/notifications?enabled=true
DELETE /api/preferences/{userId}           # Supprimer

# Notifications
GET    /api/notifications/user/{userId}    # Liste paginée
GET    /api/notifications/user/{userId}/unread
GET    /api/notifications/user/{userId}/unread-count
PUT    /api/notifications/{id}/read
PUT    /api/notifications/user/{userId}/read-all
DELETE /api/notifications/{id}

# WebSocket
WS     /ws                                 # Connexion temps réel
```

### Job Portal Service (8080)

```bash
GET    /api/jobs/search                    # Rechercher
GET    /api/jobs/{id}                      # Détails
GET    /api/jobs/{id}/summarize            # Résumé IA
POST   /api/jobs/fetch                     # Agréger (manuel)
POST   /api/cv/parse                       # Analyser CV
```

---

## 🧪 Scénario de Test Complet

```bash
# 1. Créer un utilisateur (via frontend ou Auth Service)
curl -X POST http://localhost:9000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@test.com","password":"test123"}'

# 2. Créer des préférences pour userId=1
curl -X POST http://localhost:9100/api/preferences \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "email": "test@test.com",
    "preferredJobTypes": ["REMOTE"],
    "preferredLocations": ["Remote"],
    "preferredSkills": ["Java", "Python", "Docker"],
    "keywords": "backend, microservices",
    "notificationsEnabled": true
  }'

# 3. Déclencher l'agrégation
curl -X POST http://localhost:8080/api/jobs/fetch

# 4. Attendre 5-10 secondes pour le matching

# 5. Vérifier les notifications
curl http://localhost:9100/api/notifications/user/1

# 6. Voir les logs du matching
docker logs -f global-job-finder-notification
```

---

## 📊 Services et Ports

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 4200 | Interface Angular |
| Auth Service | 9000 | Authentification |
| Job Portal | 8080 | Gestion jobs |
| **Notification** ⭐ | **9100** | **Notifications + Kafka** |
| AI Service | 8000 | Analyse CV/NLP |
| **Kafka** ⭐ | **9092** | **Message broker** |
| **Zookeeper** ⭐ | **2181** | **Coordinateur Kafka** |
| MySQL | 3306 | Base de données |

---

## 🔧 Troubleshooting

### Problème: Service ne démarre pas

```bash
# Voir les logs
docker-compose logs [service-name]

# Redémarrer un service
docker-compose restart [service-name]

# Rebuild et relancer
docker-compose up --build -d [service-name]
```

### Problème: Kafka ne se connecte pas

```bash
# Vérifier Zookeeper
docker logs global-job-finder-zookeeper

# Vérifier Kafka
docker logs global-job-finder-kafka

# Lister les topics
docker exec -it global-job-finder-kafka \
  kafka-topics --bootstrap-server localhost:9092 --list
```

### Problème: Pas de notifications

```bash
# 1. Vérifier les préférences
curl http://localhost:9100/api/preferences/1

# 2. Vérifier que notificationsEnabled: true

# 3. Voir les logs de matching
docker logs -f global-job-finder-notification

# 4. Vérifier que des jobs ont été agrégés
curl http://localhost:8080/api/jobs/search
```

---

## 📚 Documentation Complète

- **KAFKA_NOTIFICATIONS_GUIDE.md** - Guide détaillé avec architecture
- **IMPLEMENTATION_SUMMARY.md** - Résumé technique de l'implémentation
- **backend/notification-service/README.md** - Documentation API complète
- **CAHIER_DES_CHARGES.md** - Spécifications projet

---

## 🛑 Arrêter les Services

```bash
# Script PowerShell
.\stop-project.ps1

# OU manuellement
docker-compose down

# Supprimer aussi les volumes
docker-compose down -v
```

---

## ✅ Checklist Premier Démarrage

- [ ] Docker Desktop est lancé
- [ ] Ports 3306, 8000, 8080, 9000, 9092, 9100, 4200 sont libres
- [ ] `docker-compose up --build -d` exécuté
- [ ] Attendre 60 secondes que tout démarre
- [ ] Vérifier http://localhost:4200 dans le navigateur
- [ ] Tester la création de préférences
- [ ] Déclencher l'agrégation manuelle
- [ ] Vérifier les notifications

---

## 🎉 C'est Prêt!

Vous avez maintenant:
- ✅ 4 microservices (Auth, Job Portal, Notification, AI)
- ✅ Apache Kafka pour messaging
- ✅ Notifications temps réel
- ✅ Matching intelligent
- ✅ Tout dans Docker

**Bon développement!** 🚀
