# 🔔 TEST NOTIFICATIONS TEMPS RÉEL - GUIDE COMPLET

## 🎯 OBJECTIF
Vérifier que **le candidat reçoit une notification en temps réel** quand une nouvelle offre correspond à son profil configuré dans les préférences.

---

## 📋 ÉTAPE 1: CONFIGURATION PRÉFÉRENCES

### **URL:** `http://localhost:4200/preferences`

### **Actions à faire:**
1. **📧 Email:** Vérifier email pré-rempli
2. **🔔 Notifications:** Activer le toggle "Enable Notifications"
3. **💼 Job Types:** Sélectionner (ex: Full-time, Remote)
4. **📍 Locations:** Ajouter (ex: Paris, Remote)
5. **🛠️ Skills:** Ajouter compétences (ex: JavaScript, Python, React)
6. **🔍 Keywords:** Ajouter mots-clés (ex: developer, frontend)
7. **💾 Sauvegarder:** Cliquer "Save Preferences"

### **Résultat Attendu:**
```
✅ Message: "Preferences saved successfully! You will receive notifications for matching jobs."
✅ Données sauvées en base MySQL
✅ Algorithme matching activé
```

---

## 🔔 ÉTAPE 2: VÉRIFICATION WEBSOCKET

### **URL:** `http://localhost:4200/jobs`

### **Vérifications Interface:**
1. **🔗 Connection WebSocket:** Point vert à côté du badge notification
2. **🔔 Badge Notification:** Icône cloche en haut à droite
3. **📊 Count Initial:** Nombre notifications non lues
4. **🌐 Status:** "Connected" affiché

### **Console Browser (F12):**
```javascript
// Vérifier connexion WebSocket
console.log("WebSocket connected"); 
// Messages doivent apparaître
```

---

## 🚀 ÉTAPE 3: DÉCLENCHEMENT NOTIFICATION

### **Méthode 1: Fetch Jobs Automatique**
```powershell
# Déclencher fetch jobs pour créer nouvelles offres
Invoke-WebRequest -Uri "http://localhost:8080/api/admin/fetch-jobs" -Method POST -UseBasicParsing
```

### **Méthode 2: Script Automatique**
```powershell
# Script complet de test
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder\Global Job Finder"

Write-Host "🔔 DÉCLENCHEMENT NOTIFICATION..." -ForegroundColor Magenta

# 1. Fetch nouvelles offres
$response = Invoke-WebRequest -Uri "http://localhost:8080/api/admin/fetch-jobs" -Method POST -UseBasicParsing
Write-Host "✅ Jobs fetchés: $($response.StatusCode)" -ForegroundColor Green

# 2. Attendre processing Kafka (5s)
Write-Host "⏳ Processing Kafka..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# 3. Vérifier notifications
Write-Host "🔔 Vérifiez votre badge notification sur: http://localhost:4200/jobs" -ForegroundColor Cyan
start http://localhost:4200/jobs
```

---

## 📊 ÉTAPE 4: VÉRIFICATION RÉSULTATS

### **Interface Frontend (Temps Réel):**
1. **🔔 Badge Notification:** Nombre augmente automatiquement
2. **🔴 Point Rouge:** Apparaît sur badge si nouvelles notifications
3. **📝 Liste Notifications:** Nouvelles offres matchées apparaissent
4. **⏱️ Timestamps:** "Just now" ou "2m ago"

### **Dropdown Notifications:**
```
🎯 Nouveau job correspond à votre profil !
📍 Remote • Full-time Developer
💼 React/JavaScript position  
🕐 Just now
```

### **Console Logs:**
```javascript
// Messages WebSocket reçus
"Notification received: Job Match"
"Badge count updated: 3"
"New job notification displayed"
```

---

## 🔍 ÉTAPE 5: ALGORITHME MATCHING

### **Comment ça marche:**
```
1. 📋 PRÉFÉRENCES CANDIDAT:
   - Skills: ["JavaScript", "React", "Node.js"]
   - Location: ["Paris", "Remote"] 
   - Job Types: ["Full-time", "Remote"]
   - Keywords: ["developer", "frontend"]

2. 🔍 NOUVELLES OFFRES FETCHÉES:
   - Titre: "React Developer - Remote"
   - Skills: "React, JavaScript, CSS"
   - Type: "Full-time" 
   - Location: "Remote"

3. ✅ MATCHING ALGORITHM:
   - Skills match: React ✅ JavaScript ✅
   - Location match: Remote ✅
   - Job type match: Full-time ✅
   - Keywords match: "developer" ✅
   
4. 🔔 NOTIFICATION KAFKA:
   - Event: JobMatchEvent
   - User: candidat_id
   - Job: job_id
   - Match Score: 85%

5. ⚡ WEBSOCKET TEMPS RÉEL:
   - Push notification frontend
   - Badge count +1
   - Dropdown mise à jour
   - Email envoyé (optionnel)
```

---

## 🧪 SCRIPT TEST COMPLET

```powershell
# SCRIPT DE TEST NOTIFICATIONS TEMPS RÉEL
Write-Host "🧪 TEST NOTIFICATIONS CANDIDAT" -ForegroundColor Magenta

# 1. Ouvrir preferences
Write-Host "`n📋 1. Configuration préférences..." -ForegroundColor Yellow
start http://localhost:4200/preferences
Read-Host "Configurez vos préférences puis appuyez Entrée"

# 2. Ouvrir jobs page  
Write-Host "`n🔔 2. Page jobs pour WebSocket..." -ForegroundColor Yellow
start http://localhost:4200/jobs
Start-Sleep -Seconds 3

# 3. Déclencher fetch jobs
Write-Host "`n🚀 3. Déclenchement fetch jobs..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/admin/fetch-jobs" -Method POST -UseBasicParsing
    Write-Host "✅ Fetch jobs réussi: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur fetch jobs: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Attendre processing
Write-Host "`n⏳ 4. Processing Kafka + Matching..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

# 5. Résultats
Write-Host "`n🔔 5. VÉRIFIEZ MAINTENANT:" -ForegroundColor Magenta
Write-Host "   ✅ Badge notification mis à jour" -ForegroundColor Green
Write-Host "   ✅ Nouvelles notifications dans dropdown" -ForegroundColor Green  
Write-Host "   ✅ Timestamps 'Just now'" -ForegroundColor Green
Write-Host "   ✅ WebSocket connection active" -ForegroundColor Green
```

---

## 📊 RÉSULTATS ATTENDUS

### **✅ Succès = Notification Temps Réel:**
```
🔔 Badge: 3 → 4 (en temps réel)
📝 Dropdown: "Nouveau job correspond à votre profil!"  
⏱️ Timestamp: "Just now"
🔗 WebSocket: Connected (point vert)
📧 Email: Optionnel selon config
```

### **❌ Échec = Pas de notification:**
```
🔔 Badge: Pas de changement
📝 Dropdown: Pas de nouvelles notifications
⚠️ WebSocket: Déconnecté (point rouge)
🔍 Check: Préférences mal configurées
```

---

## 🔧 DEBUGGING SI PROBLÈME

### **1. WebSocket Pas Connecté:**
```javascript
// Console Browser (F12)
// Vérifier erreurs WebSocket
console.log("WebSocket status");
```

### **2. Pas de Matching:**
```
- Vérifier préférences sauvegardées
- Check skills correspondent aux offres
- Vérifier job types/locations
- Look console backend pour erreurs
```

### **3. Kafka Issues:**
```bash
# Vérifier topics Kafka
docker exec global-job-finder-kafka kafka-topics --bootstrap-server localhost:9092 --list

# Vérifier messages
docker logs global-job-finder-notification
```

---

## 🎯 COMMANDES RAPIDES

### **Test en 1 minute:**
```powershell
# Configuration + Test
start http://localhost:4200/preferences # Configurer
start http://localhost:4200/jobs        # Observer
Invoke-WebRequest -Uri "http://localhost:8080/api/admin/fetch-jobs" -Method POST -UseBasicParsing # Déclencher
# → Observer badge notification se mettre à jour en temps réel !
```

---

## ✅ VALIDATION FINALE

**Le système fonctionne si:**
1. ✅ **Préférences sauvegardées** avec succès
2. ✅ **WebSocket connecté** (point vert)
3. ✅ **Badge notification** se met à jour automatiquement
4. ✅ **Nouvelles offres** apparaissent dans dropdown
5. ✅ **Matching intelligent** selon critères configurés

**→ LE CANDIDAT REÇOIT BIEN SES NOTIFICATIONS EN TEMPS RÉEL !** 🔔✨
