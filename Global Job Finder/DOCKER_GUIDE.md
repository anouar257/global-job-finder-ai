# Guide de Démarrage Docker - Global Job Finder

## 🚀 Démarrage Rapide

### Prérequis
- Docker Desktop installé et en cours d'exécution
- PowerShell

### Option 1: Utiliser le script PowerShell (Recommandé)
```powershell
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder\Global Job Finder"
.\start-project.ps1
```

### Option 2: Commandes manuelles
```powershell
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder\Global Job Finder"
docker-compose up --build
```

## 📦 Services Disponibles

Une fois les services démarrés, vous pouvez accéder à :

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:4200 | Interface utilisateur Angular |
| **Backend API** | http://localhost:8080 | API Spring Boot |
| **AI Service** | http://localhost:8000 | Service de résumé IA (FastAPI) |
| **MySQL** | localhost:3306 | Base de données |

### Endpoints Backend
- Health Check: http://localhost:8080/actuator/health
- API Jobs: http://localhost:8080/api/jobs
- API Auth: http://localhost:8080/api/auth

### Endpoints AI Service
- Root: http://localhost:8000/
- Docs: http://localhost:8000/docs
- Summarize: http://localhost:8000/summarize

## 🛠️ Commandes Utiles

### Démarrer les services
```powershell
docker-compose up --build
```

### Démarrer en arrière-plan
```powershell
docker-compose up -d --build
```

### Arrêter les services
```powershell
docker-compose down
```
ou
```powershell
.\stop-project.ps1
```

### Voir les logs
```powershell
# Tous les services
docker-compose logs -f

# Un service spécifique
docker-compose logs -f frontend
docker-compose logs -f job-portal-service
docker-compose logs -f ai-summarizer-service
docker-compose logs -f mysql-db
```

### Reconstruire un service spécifique
```powershell
docker-compose up --build frontend
docker-compose up --build job-portal-service
docker-compose up --build ai-summarizer-service
```

### Nettoyer complètement
```powershell
# Arrêter et supprimer les conteneurs, réseaux et volumes
docker-compose down -v

# Supprimer les images Docker
docker-compose down --rmi all
```

## 🐛 Résolution des Problèmes

### Erreur: "no configuration file provided"
**Cause**: Vous n'êtes pas dans le bon répertoire.
**Solution**: 
```powershell
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder\Global Job Finder"
```

### Erreur: Port déjà utilisé
**Cause**: Un service utilise déjà le port.
**Solution**:
```powershell
# Voir les ports utilisés
netstat -ano | findstr "4200"
netstat -ano | findstr "8080"
netstat -ano | findstr "8000"
netstat -ano | findstr "3306"

# Arrêter les conteneurs existants
docker-compose down
```

### Services ne démarrent pas
**Vérifier les logs**:
```powershell
docker-compose logs
```

**Redémarrer Docker Desktop** et réessayer.

### Base de données ne se connecte pas
**Vérifier le healthcheck**:
```powershell
docker-compose ps
```

**Attendre** que le service MySQL soit "healthy" avant que le backend démarre.

## 🔄 Workflow de Développement

### Développement avec Hot Reload

Pour le développement, vous pouvez exécuter les services localement :

#### Frontend
```powershell
cd frontend
npm install
ng serve
```

#### Backend
```powershell
cd job-portal-service
.\mvnw spring-boot:run
```

#### AI Service
```powershell
cd ai-summarizer-service
pip install -r requirements.txt
uvicorn main:app --reload
```

### Base de données uniquement
```powershell
docker-compose up mysql-db
```

## 📊 Vérification du Statut

### Vérifier que tous les conteneurs sont en cours d'exécution
```powershell
docker ps
```

### Vérifier le health des services
```powershell
docker-compose ps
```

## 🗄️ Base de Données

### Connexion MySQL
- **Host**: localhost
- **Port**: 3306
- **Database**: job_portal_db
- **Username**: root
- **Password**: rootpassword

### Se connecter à la base de données
```powershell
docker exec -it global-job-finder-mysql mysql -uroot -prootpassword job_portal_db
```

## 🎯 Premier Lancement

Lors du premier lancement :
1. Le téléchargement des images Docker peut prendre plusieurs minutes
2. La construction des services prend 5-10 minutes
3. Les dépendances Maven, npm et pip seront téléchargées
4. La base de données sera créée automatiquement

**Soyez patient** lors de la première exécution ! ☕

## ✅ Vérification Post-Démarrage

Après le démarrage, vérifiez :

1. **Frontend**: http://localhost:4200 (devrait afficher l'application)
2. **Backend Health**: http://localhost:8080/actuator/health (devrait retourner {"status":"UP"})
3. **AI Service**: http://localhost:8000/docs (devrait afficher Swagger UI)

## 📝 Notes Importantes

- Les volumes Docker persistent les données MySQL entre les redémarrages
- Pour une réinitialisation complète, utilisez `docker-compose down -v`
- Le frontend est servi par nginx en production (pas ng serve)
- Les services dépendent de l'ordre de démarrage (MySQL → AI → Backend → Frontend)
