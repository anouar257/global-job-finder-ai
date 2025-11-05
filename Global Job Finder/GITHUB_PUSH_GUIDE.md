# 🚀 GUIDE - TRANSFÉRER LE PROJET SUR GITHUB

## 📋 ÉTAPES COMPLÈTES

### **ÉTAPE 1 : Créer un Repository sur GitHub**

1. Allez sur https://github.com/new
2. **Repository name** : `global-job-finder-ai`
3. **Description** : `AI-powered job search platform with CV analysis`
4. **Visibility** : Public (ou Private si vous préférez)
5. **Initialize** : ❌ Décochez "Add a README" (vous en avez déjà un)
6. Cliquez **"Create repository"**

---

## 🔧 COMMANDES GIT

### **OPTION 1 : Si vous avez déjà un repository local (VOTRE CAS)**

```bash
# 1. Aller dans le dossier du projet
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder"

# 2. Vérifier le statut Git
git status

# 3. Ajouter tous les fichiers
git add .

# 4. Faire un commit initial
git commit -m "Initial commit: Global Job Finder AI - Complete project with microservices architecture"

# 5. Ajouter l'URL du repository GitHub
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git

# 6. Renommer la branche (si nécessaire)
git branch -M main

# 7. Pousser vers GitHub
git push -u origin main
```

---

### **OPTION 2 : Si vous n'avez pas encore de repository local**

```bash
# 1. Créer un dossier pour le projet
mkdir global-job-finder-ai
cd global-job-finder-ai

# 2. Initialiser Git
git init

# 3. Ajouter l'URL du repository
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git

# 4. Ajouter tous les fichiers
git add .

# 5. Faire un commit
git commit -m "Initial commit: Global Job Finder AI"

# 6. Pousser vers GitHub
git push -u origin main
```

---

## 📝 COMMANDES DÉTAILLÉES POUR VOTRE CAS

Puisque vous avez déjà un repository local, voici les commandes exactes :

### **Étape 1 : Vérifier le statut**
```bash
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder"
git status
```

**Résultat attendu** :
```
On branch main
Changes to be committed:
  new file:   Global Job Finder/CAHIER_DES_CHARGES.md
  new file:   Global Job Finder/SPECIFICATIONS_TECHNIQUES.md
  ...
```

### **Étape 2 : Faire le commit**
```bash
git commit -m "docs: Add complete project documentation (cahier des charges, specifications)"
```

### **Étape 3 : Ajouter l'URL GitHub**
```bash
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git
```

**OU si le remote existe déjà** :
```bash
git remote set-url origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git
```

### **Étape 4 : Vérifier le remote**
```bash
git remote -v
```

**Résultat attendu** :
```
origin  https://github.com/VOTRE_USERNAME/global-job-finder-ai.git (fetch)
origin  https://github.com/VOTRE_USERNAME/global-job-finder-ai.git (push)
```

### **Étape 5 : Pousser vers GitHub**
```bash
git push -u origin main
```

---

## 🔐 AUTHENTIFICATION GITHUB

### **Option A : Token d'Accès Personnel (Recommandé)**

1. Allez sur https://github.com/settings/tokens
2. Cliquez **"Generate new token"** → **"Generate new token (classic)"**
3. **Token name** : `global-job-finder-push`
4. **Expiration** : 90 jours (ou Custom)
5. **Scopes** : Cochez `repo` (accès complet aux repositories)
6. Cliquez **"Generate token"**
7. **Copiez le token** (vous ne pourrez plus le voir après)

**Utilisation** :
```bash
git push -u origin main

# Quand demandé :
# Username: VOTRE_USERNAME
# Password: COLLER_LE_TOKEN_ICI
```

### **Option B : SSH (Plus sécurisé)**

1. Générer une clé SSH :
```bash
ssh-keygen -t ed25519 -C "votre.email@example.com"
```

2. Ajouter la clé à GitHub :
   - Allez sur https://github.com/settings/keys
   - Cliquez **"New SSH key"**
   - Collez votre clé publique

3. Utiliser SSH pour le push :
```bash
git remote set-url origin git@github.com:VOTRE_USERNAME/global-job-finder-ai.git
git push -u origin main
```

---

## 📦 STRUCTURE GITHUB

Votre repository aura cette structure :

```
global-job-finder-ai/
├── Global Job Finder/
│   ├── frontend/
│   │   ├── src/
│   │   ├── angular.json
│   │   ├── package.json
│   │   └── Dockerfile
│   ├── backend/
│   │   ├── job-portal-service/
│   │   │   ├── src/
│   │   │   ├── pom.xml
│   │   │   └── Dockerfile
│   │   └── ai-summarizer-service/
│   │       ├── main.py
│   │       ├── requirements.txt
│   │       └── Dockerfile
│   ├── docker-compose.yml
│   ├── README.md
│   ├── CAHIER_DES_CHARGES.md
│   ├── SPECIFICATIONS_TECHNIQUES.md
│   └── ... (autres docs)
├── .gitignore
└── .git/
```

---

## 🚀 COMMANDES RAPIDES (COPIER-COLLER)

### **Pour Windows PowerShell** :

```powershell
# 1. Aller dans le dossier
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder"

# 2. Vérifier le statut
git status

# 3. Ajouter tous les fichiers
git add .

# 4. Commit
git commit -m "Initial commit: Global Job Finder AI - Complete microservices project"

# 5. Ajouter le remote
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git

# 6. Renommer la branche en main
git branch -M main

# 7. Pousser
git push -u origin main
```

### **Pour Git Bash / CMD** :

```bash
cd C:\Users\anoua\Desktop\PROJECT\Global\ Job\ Finder
git status
git add .
git commit -m "Initial commit: Global Job Finder AI - Complete microservices project"
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git
git branch -M main
git push -u origin main
```

---

## ✅ VÉRIFICATION

Après le push, vérifiez sur GitHub :

1. Allez sur https://github.com/VOTRE_USERNAME/global-job-finder-ai
2. Vous devez voir :
   - ✅ Tous vos fichiers
   - ✅ Dossiers frontend, backend
   - ✅ Documentation (README, CAHIER_DES_CHARGES, etc.)
   - ✅ docker-compose.yml
   - ✅ .gitignore

---

## 🔄 MISES À JOUR FUTURES

Après le premier push, pour les mises à jour :

```bash
# Faire des changements...

# Ajouter les fichiers modifiés
git add .

# Commit
git commit -m "Description des changements"

# Pousser
git push origin main
```

---

## 🛠️ DÉPANNAGE

### **Erreur : "fatal: remote origin already exists"**
```bash
git remote remove origin
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git
```

### **Erreur : "Permission denied (publickey)"**
- Utilisez un token d'accès personnel (Option A ci-dessus)
- OU configurez SSH correctement (Option B)

### **Erreur : "Branch 'main' set up to track remote 'origin/main'"**
- C'est normal ! Ça veut dire que ça fonctionne

### **Vérifier la configuration Git**
```bash
git config --list
git config user.name
git config user.email
```

---

## 📋 CHECKLIST FINALE

- [ ] Repository créé sur GitHub
- [ ] Dossier local avec Git initialisé
- [ ] Tous les fichiers ajoutés (`git add .`)
- [ ] Commit effectué (`git commit -m "..."`)
- [ ] Remote ajouté (`git remote add origin ...`)
- [ ] Branche renommée en main (`git branch -M main`)
- [ ] Push effectué (`git push -u origin main`)
- [ ] Vérification sur GitHub ✅

---

## 🎯 RÉSUMÉ

**Commande unique pour tout faire** (si vous avez déjà un repository local) :

```bash
cd "C:\Users\anoua\Desktop\PROJECT\Global Job Finder" && \
git add . && \
git commit -m "Initial commit: Global Job Finder AI - Complete project" && \
git remote add origin https://github.com/VOTRE_USERNAME/global-job-finder-ai.git && \
git branch -M main && \
git push -u origin main
```

**N'oubliez pas de remplacer** `VOTRE_USERNAME` par votre vrai username GitHub ! 🚀

---

**Bon push sur GitHub ! 🎉**
