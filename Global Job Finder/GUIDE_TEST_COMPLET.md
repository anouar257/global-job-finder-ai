# 🧪 GUIDE DE TEST COMPLET - Global Job Finder

## ✅ CORRECTIONS EFFECTUÉES

### 1️⃣ **Authentification (Login & Register)**
- ✅ Ajout de gestion d'erreur améliorée dans `AuthService`
- ✅ Ajout d'un endpoint `/api/auth/health` pour tester la connectivité
- ✅ Correction CORS dans `AuthController`
- ✅ Logs détaillés pour déboguer les erreurs
- ✅ Messages d'erreur plus clairs

### 2️⃣ **Page Register - Complètement Modernisée**
- ✅ Design glassmorphism avec gradients magnifiques
- ✅ Dark mode support complet avec toggle
- ✅ Validation de formulaire avancée
- ✅ Confirmation de mot de passe obligatoire
- ✅ Messages d'erreur et succès stylisés
- ✅ Animations fluides
- ✅ Responsive design

### 3️⃣ **Analyse de CV par IA**
- ✅ Endpoint `/api/cv/parse` dans le backend
- ✅ Service Python avec extraction de compétences et entreprises
- ✅ Page de profil complète avec upload de CV
- ✅ Pré-remplissage automatique du formulaire
- ✅ Support PDF et DOCX
- ✅ Ajout de `/api/cv/**` aux endpoints publics

### 4️⃣ **Affichage des Jobs**
- ✅ Logique de retry pour charger les jobs
- ✅ Meilleure gestion d'erreur
- ✅ Logs console pour déboguer

### 5️⃣ **Configuration de Sécurité**
- ✅ CORS configuré correctement
- ✅ Endpoints publics : `/api/auth/**`, `/api/jobs/**`, `/api/cv/**`
- ✅ JWT configuré pour l'authentification

---

## 🧪 TESTS À EFFECTUER

### **TEST 1 : Vérifier la Connectivité Backend**

1. **Ouvrez** http://localhost:8080/api/auth/health dans votre navigateur
2. **Résultat attendu** : 
   ```json
   {
     "status": "healthy",
     "service": "Auth Service",
     "timestamp": "2025-11-05T00:55:00"
   }
   ```
3. **Si ça ne marche pas** : Le backend n'est pas accessible, vérifiez les logs Docker

---

### **TEST 2 : Inscription (Register)**

1. **Ouvrez** http://localhost:4200
2. **Cliquez** sur "Sign up" ou allez directement sur http://localhost:4200/register
3. **Remplissez** le formulaire :
   - Nom Complet: `Test User`
   - Email: `test@example.com`
   - Mot de passe: `test123`
   - Confirmer mot de passe: `test123`
4. **Cliquez** sur "S'inscrire" (bouton violet)
5. **Résultat attendu** : 
   - Message de succès vert : "Inscription réussie! Redirection..."
   - Redirection automatique vers la page des jobs après 1.5 secondes
6. **Si ça échoue** : 
   - Message d'erreur rouge s'affiche
   - Vérifiez les logs dans la console du navigateur (F12)
   - Vérifiez les logs du backend Docker

---

### **TEST 3 : Connexion (Login)**

1. **Ouvrez** http://localhost:4200/login
2. **Remplissez** le formulaire :
   - Email: `test@example.com` (l'utilisateur créé au TEST 2)
   - Mot de passe: `test123`
3. **Cliquez** sur "Se connecter"
4. **Résultat attendu** : 
   - Redirection vers la page des jobs
   - Header affiche : "🌍 Global Job Finder AI"
   - Nombre d'offres affiché
5. **Si ça échoue** : 
   - Message rouge : "Échec de la connexion. Vérifiez vos identifiants."
   - Vérifiez que l'utilisateur a bien été créé au TEST 2

---

### **TEST 4 : Affichage des Jobs**

1. **Après connexion**, vous devriez voir la page jobs
2. **Résultat attendu** :
   - Liste de jobs s'affiche (grille ou liste)
   - Header montre "X offres"
   - Boutons : 👤 (Profil), ❤️ (Favoris), 🌙 (Dark mode)
3. **Si aucun job ne s'affiche** :
   - Message "No jobs found"
   - Ouvrez la console (F12) et vérifiez les logs
   - Recherchez "Jobs loaded:" dans la console
   - Vérifiez que le backend peut accéder aux APIs externes

---

### **TEST 5 : Dark Mode**

1. **Sur n'importe quelle page**, cliquez sur l'icône 🌙 (ou ☀️)
2. **Résultat attendu** :
   - Transition fluide vers le mode sombre
   - Tous les éléments changent de couleur
   - L'icône change de 🌙 à ☀️
3. **Vérifiez** que le mode persiste après rafraîchissement

---

### **TEST 6 : Page de Profil et Upload de CV**

1. **Cliquez** sur l'icône 👤 en haut à droite
2. **Vous arrivez** sur http://localhost:4200/profile
3. **Résultat attendu** :
   - Page de profil moderne s'affiche
   - Section "Importez votre CV" visible
   - Formulaire avec tous les champs

#### **6A : Upload de CV (PDF ou DOCX)**

1. **Cliquez** sur "📂 Téléverser mon CV"
2. **Sélectionnez** un fichier PDF ou DOCX (max 10MB)
3. **Résultat attendu** :
   - Message "Analyse en cours..." pendant 2-5 secondes
   - Section "✨ Résultats de l'analyse" apparaît
   - **Compétences détectées** affichées en badges bleus
   - **Entreprises mentionnées** affichées en liste
   - **Formulaire pré-rempli** automatiquement :
     - Champ "Compétences" rempli avec les skills détectées
     - Champ "Entreprises" rempli avec les entreprises
     - Champ "Expérience" rempli avec un résumé

4. **Si ça échoue** :
   - Message d'erreur rouge s'affiche
   - Vérifiez les logs console (F12)
   - Vérifiez que le fichier est bien PDF ou DOCX
   - Vérifiez la taille du fichier (< 10MB)

#### **6B : Enregistrer le Profil**

1. **Complétez** les champs manquants (nom, email, etc.)
2. **Cliquez** sur "💾 Enregistrer le Profil"
3. **Résultat attendu** :
   - Profil sauvegardé en localStorage
   - Message de confirmation
4. **Vérifiez** en rafraîchissant la page que les données persistent

---

### **TEST 7 : Favoris**

1. **Sur la page jobs**, cliquez sur ❤️ sur une carte de job
2. **Résultat attendu** :
   - Le cœur devient rouge/plein
   - Le compteur sur l'icône ❤️ du header augmente
3. **Cliquez** sur l'icône ❤️ du header
4. **Résultat attendu** :
   - Redirection vers /favorites
   - Liste des jobs favoris s'affiche
   - Possibilité de cliquer sur un job pour voir les détails

---

### **TEST 8 : Modal de Détails de Job**

1. **Sur la page jobs**, cliquez sur une carte de job
2. **Résultat attendu** :
   - Modal s'ouvre avec fond blur
   - **Résumé IA** s'affiche (loading puis texte)
   - **Description complète** visible
   - **Tags** affichés
   - Boutons "Postuler", "Ajouter aux favoris", "Fermer"
3. **Cliquez** en dehors du modal ou sur "Fermer"
4. **Résultat attendu** : Modal se ferme

---

## 🔧 DÉBOGAGE

### **Si le Login/Register ne fonctionne pas :**

1. **Ouvrez la console** du navigateur (F12)
2. **Allez** dans l'onglet "Network"
3. **Essayez** de vous connecter
4. **Cherchez** la requête à `/api/auth/login`
5. **Vérifiez** :
   - Status code : doit être 200
   - Si 401 : mauvais identifiants
   - Si 500 : erreur serveur
   - Si CORS error : problème de configuration backend

### **Commandes Docker Utiles :**

```bash
# Voir les logs du backend
docker logs global-job-finder-backend

# Voir les logs du service IA
docker logs global-job-finder-ai

# Voir les logs de MySQL
docker logs global-job-finder-mysql

# Voir tous les containers en cours
docker ps

# Redémarrer un service spécifique
docker restart global-job-finder-backend
```

### **Si les Jobs ne s'affichent pas :**

1. **Console navigateur** : Cherchez "Jobs loaded:" et "Retry"
2. **Vérifiez** que le backend peut accéder aux APIs externes
3. **Testez** manuellement : http://localhost:8080/api/jobs/search?page=0&size=12

### **Si le CV Parser ne fonctionne pas :**

1. **Vérifiez** que le service IA est lancé : `docker ps | grep ai`
2. **Testez** le health check : http://localhost:8000/
3. **Vérifiez** les logs : `docker logs global-job-finder-ai`

---

## 📊 ENDPOINTS DISPONIBLES

| Endpoint | Méthode | Description |
| :--- | :--- | :--- |
| `/api/auth/health` | GET | Health check auth service |
| `/api/auth/register` | POST | Inscription |
| `/api/auth/login` | POST | Connexion |
| `/api/jobs/search` | GET | Recherche de jobs |
| `/api/jobs/{id}` | GET | Détails d'un job |
| `/api/jobs/{id}/summarize` | GET | Résumé IA d'un job |
| `/api/cv/parse` | POST | Parser un CV |
| `/api/cv/health` | GET | Health check CV service |

---

## 🎯 CHECKLIST COMPLÈTE

- [ ] Backend accessible (http://localhost:8080/api/auth/health)
- [ ] Service IA accessible (http://localhost:8000/)
- [ ] Frontend accessible (http://localhost:4200)
- [ ] Inscription fonctionne
- [ ] Connexion fonctionne
- [ ] Jobs s'affichent
- [ ] Dark mode fonctionne
- [ ] Favoris fonctionnent
- [ ] Modal de détails fonctionne
- [ ] Page de profil accessible
- [ ] Upload de CV fonctionne
- [ ] Compétences extraites correctement
- [ ] Formulaire pré-rempli automatiquement
- [ ] Sauvegarde du profil fonctionne

---

## ✨ NOUVEAU DESIGN

### **Page Register :**
- Gradient bleu-violet-rose
- Glassmorphism card
- Dark mode toggle
- Animations fluides
- Confirmation de mot de passe
- Messages d'erreur stylisés

### **Page Profil :**
- Design moderne cohérent
- Section upload de CV proéminente
- Résultats d'analyse avec badges
- Formulaire complet et clair
- Dark mode support

---

## 🚀 PROCHAINES ÉTAPES

1. **Tester** tous les scénarios ci-dessus
2. **Noter** les bugs rencontrés
3. **Vérifier** les logs pour identifier les problèmes
4. **Améliorer** si nécessaire

**Bonne chance avec les tests ! 🎉**
