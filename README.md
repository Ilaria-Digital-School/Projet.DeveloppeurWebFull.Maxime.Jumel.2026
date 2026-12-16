# SteamTools API

Une API backend moderne basée sur Node.js/Express pour gérer les utilisateurs, l'authentification, et les tickets. Cette application fournit une base solide pour un système de support utilisateur avec gestion des rôles et sécurité avancée.

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Démarrage](#-démarrage)
- [Architecture](#-architecture)
- [Endpoints API](#-endpoints-api)
- [Authentification](#-authentification)
- [Sécurité](#-sécurité)
- [Modèles de Données](#-modèles-de-données)
- [Dépendances](#-dépendances)
- [Développement](#-développement)
- [Licence](#-licence)

## ✨ Fonctionnalités

### Authentification et Autorisation
- ✅ Inscription et connexion sécurisées
- ✅ JWT (JSON Web Tokens) pour l'authentification
- ✅ Cookies sécurisés avec HttpOnly
- ✅ Système de rôles (admin, user)
- ✅ Protection rate limiting sur les endpoints d'authentification
- ✅ Hash de mot de passe avec bcrypt

### Gestion des Utilisateurs
- ✅ Profils utilisateur détaillés
- ✅ Gestion des soldes
- ✅ Support de la langue et devise
- ✅ Historique des connexions
- ✅ Système de bannissement

### Gestion des Tickets
- ✅ Création et suivi des tickets utilisateur
- ✅ Association des tickets aux utilisateurs

### Sécurité
- ✅ Helmet.js pour les headers de sécurité HTTP
- ✅ CORS configurable
- ✅ Rate limiting
- ✅ Validation des entrées
- ✅ Limitation de la taille des requêtes (10KB)

### Monitoring
- ✅ Endpoints health check
- ✅ Ping avec mesure de latence
- ✅ Logs de performance

## 📋 Prérequis

Avant de commencer, vous devez avoir installés:

- **Node.js** (version 14 ou supérieure) - [Télécharger](https://nodejs.org/)
- **npm** (généralement inclus avec Node.js)
- **MongoDB** (version 4.4 ou supérieure) - [Installation](https://docs.mongodb.com/manual/installation/)
  - Ou utiliser MongoDB Atlas (cloud)

Vérifiez votre installation:
```bash
node --version
npm --version
# mongo --version  (si MongoDB est installé localement)
```

## 🚀 Installation

### 1. Cloner le repository

```bash
git clone https://github.com/Ilaria-Digital-School/Projet.DeveloppeurWebFull.Maxime.Jumel.2026.git
cd Projet.DeveloppeurWebFull.Maxime.Jumel.2026
git checkout api-react
```

### 2. Installer les dépendances

```bash
npm install
```

Cette commande installe toutes les dépendances listées dans `package.json`:
- express
- mongoose
- bcryptjs
- jsonwebtoken
- helmet
- cors
- express-rate-limit
- dotenv
- cookie-parser
- nodemon

## ⚙️ Configuration

### Variables d'environnement

Créez un fichier `.env` à la racine du projet (basé sur `exemple.env`):

```env
# Environnement
NODE_ENV=development

# Port du serveur API
API_PORT=3222

# Origine de l'application React (comma separated si plusieurs)
CLIENT_ORIGIN=http://localhost:3001

# Base de données MongoDB
# Format: mongodb://username:password@host:port/database
# Locale: mongodb://localhost:27017/steamtools
# Atlas: mongodb+srv://user:password@cluster.mongodb.net/steamtools
MONGODB_URI=mongodb://localhost:27017/steamtools

# Secret JWT - IMPORTANT: Générer une nouvelle clé en production
# Générer: openssl rand -hex 48
JWT_SECRET=votre_secret_très_long_et_aléatoire_ici
```

### Configuration Importantes

**Production:**
- Remplacez `NODE_ENV` par `production`
- Générez un nouveau `JWT_SECRET` sécurisé
- Utilisez une base de données MongoDB sécurisée (MongoDB Atlas)
- Configurez `CLIENT_ORIGIN` avec votre domaine React

**Développement:**
- Vous pouvez utiliser les valeurs par défaut
- MongoDB local ou Atlas (pour la collaboration)

## 🏃 Démarrage

### Mode Développement avec Rechargement Automatique

```bash
npm run dev
```

Le serveur démarrera sur `http://localhost:3222` par défaut.
Toute modification de fichier `.js` rechargera automatiquement le serveur grâce à **nodemon**.

### Production

```bash
node index.js
```

Le serveur écoute sur le port défini par `API_PORT` (par défaut 3222).

### Vérifier que l'API fonctionne

```bash
curl http://localhost:3222/
# Réponse: {"message":"Steamtools API","docs":"/api/v1"}

curl http://localhost:3222/api/v1/health
# Réponse: {"status":"healthy"}

curl http://localhost:3222/api/v1/ping
# Réponse: {"message":"pong"}
```

## 🏗️ Architecture

### Structure du Projet

```
.
├── index.js              # Point d'entrée principal
├── package.json          # Dépendances et scripts
├── .env                  # Variables d'environnement (ne pas commiter)
├── .env.example          # Template d'env
├── .gitignore            # Fichiers ignorés par Git
│
├── Models/              # Modèles Mongoose
│   ├── Users.js        # Modèle utilisateur
│   └── TicketUser.js   # Modèle ticket
│
├── middleware/          # Middlewares Express
│   ├── auth.js         # Authentification JWT
│   └── role.js         # Vérification des rôles
│
└── config.js           # Configuration (vide pour le moment)
```

### Flow d'Authentification

```
Client envoie credentials
        ↓
POST /api/v1/login
        ↓
Vérification du username + password
        ↓
✓ JWT généré + Cookie JWT
        ↓
Client utilise JWT dans les requêtes suivantes
        ↓
Middleware authenticate() vérifie le token
        ↓
req.user peuplé avec les données utilisateur
```

## 🔌 Endpoints API

### Authentification

#### Enregistrement (Registration)
```
POST /api/v1/register
Content-Type: application/json
X-Rate-Limited: 10 requêtes par 15 minutes

Request:
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "address": "123 Main St",
  "postalCode": "75001",
  "city": "Paris",
  "phone": "+33612345678",
  "birthdate": "1990-01-15",
  "gender": "M",
  "language": "fr",
  "currency": "EUR"
}

Response: 201
{
  "message": "User registered successfully",
  "user": { ... }
}
```

#### Connexion (Login)
```
POST /api/v1/login
Content-Type: application/json
X-Rate-Limited: 10 requêtes par 15 minutes

Request:
{
  "username": "john_doe",
  "password": "SecurePass123!"
}

Response: 200
{
  "message": "Login successful",
  "user": { ... },
  "Set-Cookie": "auth=<JWT>; HttpOnly; Secure; SameSite=Strict"
}
```

#### Profil Actuel
```
GET /api/v1/me
Authorization: Bearer <JWT>

Response: 200
{
  "user": {
    "id": "...",
    "username": "john_doe",
    "email": "john@example.com",
    "roles": ["user"],
    "solde": 0,
    "tickets": 0,
    "genre": "M",
    "language": "fr",
    "currency": "EUR"
  }
}
```

#### Déconnexion (Logout)
```
POST /api/v1/logout

Response: 200
{
  "message": "Logged out",
  "Set-Cookie": "auth=; Expires=Thu, 01 Jan 1970; Path=/; HttpOnly"
}
```

### Utilisateurs (Admin uniquement)

#### Lister tous les utilisateurs
```
GET /api/v1/users
Authorization: Bearer <JWT> (rôle: admin)

Response: 200
[
  { id: "...", username: "...", email: "..." },
  ...
]
```

#### Obtenir un utilisateur par ID
```
GET /api/v1/users/:id
Authorization: Bearer <JWT> (rôle: admin)

Response: 200
{
  "id": "...",
  "username": "...",
  "email": "...",
  ...
}
```

### Tickets (Admin uniquement)

#### Lister tous les tickets
```
GET /api/v1/tickets
Authorization: Bearer <JWT> (rôle: admin)

Response: 200
[
  { id: "...", userId: "...", status: "open" },
  ...
]
```

### Monitoring

#### Health Check
```
GET /api/v1/health

Response: 200
{
  "status": "healthy"
}
```

#### Ping avec Latence
```
GET /api/v1/ping

Response: 200
{
  "message": "pong"
}

Console: Response time: 1.23ms
```

## 🔐 Authentification

### JWT (JSON Web Tokens)

L'API utilise JWT stocké dans un cookie sécurisé:

**Propriétés du cookie:**
- `HttpOnly`: Non accessible via JavaScript (protection XSS)
- `Secure`: Transmis uniquement en HTTPS
- `SameSite=Strict`: Protection CSRF

### Statégie d'authentification côté Client

Le client React doit:

1. **Envoyer les credentials au login**
   ```javascript
   fetch('/api/v1/login', {
     method: 'POST',
     credentials: 'include', // Important!
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ username, password })
   })
   ```

2. **Inclure les credentials dans les requêtes**
   ```javascript
   fetch('/api/v1/me', {
     credentials: 'include' // Le cookie JWT sera inclus automatiquement
   })
   ```

### Génération de JWT Secret (Production)

```bash
# Linux/Mac
openssl rand -hex 48

# PowerShell (Windows)
[BitConverter]::ToString([byte[]]@(1..48 | ForEach-Object {Get-Random -Max 256})) -replace '-'
```

## 🛡️ Sécurité

### Mesures Implémentées

1. **Headers de Sécurité (Helmet.js)**
   - `X-Frame-Options`: deny
   - `X-Content-Type-Options`: nosniff
   - `X-XSS-Protection`: 1; mode=block
   - `Content-Security-Policy`: Configurée
   - `Strict-Transport-Security`: HSTS

2. **Rate Limiting**
   - Authentification: 10 requêtes par 15 minutes
   - Protège contre les attaques par force brute

3. **Validation des Entrées**
   - Username: 3-30 caractères (letters, digits, . _ -)
   - Password: 8-72 caractères
   - Validation du type et longueur des données

4. **Hash Sécurisé**
   - Mot de passe hashé avec bcrypt (coût: 10 rounds)
   - Protection temporelle contre les timing attacks

5. **CORS Configurable**
   - Whitelist des origines autorisées
   - Credentials inclus uniquement pour origines autorisées

### Bonnes Pratiques à Respecter

```javascript
// ✅ BON: Inclure credentials dans les requêtes
fetch(url, { credentials: 'include' })

// ❌ MAUVAIS: Pas de credentials
fetch(url)

// ✅ BON: Utiliser HTTPS en production
API_PORT=3222  // Avec SSL/TLS en reverse proxy

// ✅ BON: JWT Secret long et aléatoire
JWT_SECRET=abc123xyz789...

// ❌ MAUVAIS: JWT Secret faible ou évident
JWT_SECRET=mysecret
```

## 📊 Modèles de Données

### User (Utilisateur)

```javascript
{
  _id: ObjectId,
  username: String (3-30 chars, unique),
  email: String (unique, lowercase),
  password: String (hashed),
  roles: [String] // ['user'] or ['admin', 'user']
  solde: Number (default: 0),
  adress: String,
  postcode: String,
  city: String,
  contactNumber: String,
  birthdate: Date,
  genre: String,
  language: String,
  currency: String,
  IsBanned: Boolean (default: false),
  IsVerified: Boolean (default: false),
  lastLogin: Date,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Ticket (Ticket d'utilisateur)

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  status: String // 'open', 'closed', 'pending'
  subject: String,
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 📦 Dépendances

| Dépendance | Version | Utilité |
|-----------|---------|---------|
| **express** | ^5.3.0 | Framework web |
| **mongoose** | ^9.11.4 | ODM MongoDB |
| **bcryptjs** | ^3.0.3 | Hash de mot de passe |
| **jsonwebtoken** | ^9.0.3 | Génération/vérification JWT |
| **helmet** | ^8.3.0 | Sécurité HTTP headers |
| **cors** | ^2.8.6 | CORS middleware |
| **cookie-parser** | ^1.4.7 | Parse les cookies |
| **express-rate-limit** | ^8.7.1 | Rate limiting |
| **dotenv** | ^18.0.9 | Variables d'environnement |
| **nodemon** | ^3.1.14 | ✨ Rechargement auto (dev) |

Mises à jour disponibles:
```bash
npm outdated     # Affiche les versions obsolètes
npm update       # Met à jour les dépendances
npm audit        # Vérifie les vulnérabilités
npm audit fix    # Corrige les vulnérabilités
```

## 🛠️ Développement

### Scripts Disponibles

```bash
# Développement avec rechargement automatique
npm run dev

# Lancer les tests (non configurés actuellement)
npm test
```

### Déboguer l'Application

```bash
# Avec logs détaillés
NODE_ENV=development DEBUG=* npm run dev

# Avec le debugger Node.js
node --inspect index.js

# Accéder au debugger Chrome: chrome://inspect
```

### Ajouter Nouvelles Routes

```javascript
// Dans index.js
app.post('/api/v1/ma-route', role('admin'), async (req, res) => {
  try {
    // Logique ici
    res.json({ ... });
  } catch (error) {
    res.status(500).json({ message: 'Erreur', error: error.message });
  }
});
```

### Ajouter Nouveaux Modèles

```javascript
// Dans Models/MonModele.js
const mongoose = require('mongoose');

const MonSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('MonModele', MonSchema);
```

### Tester avec cURL

```bash
# Enregistrement
curl -X POST http://localhost:3222/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"SecurePass123!","confirmPassword":"SecurePass123!"}'

# Connexion
curl -X POST http://localhost:3222/api/v1/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"username":"testuser","password":"SecurePass123!"}'

# Profil (avec cookie)
curl http://localhost:3222/api/v1/me -b cookies.txt
```

## 📝 Logs et Monitoring

L'application log automatiquement:

```
✓ Connexion MongoDB réussie
✗ Erreur de connexion MongoDB (sortie du processus)
  Login successful: Mise à jour du lastLogin
  Response time: X.XXms (ping endpoint)
  Error logs: Pour debug des erreurs
```

Exemple de logs en développement:
```
Connected to MongoDB
Server is running on port http://localhost:3222
Login error: (error details)
Response time: 2.45ms
```

## 🤝 Collaboration

Pour contribuer au projet:

1. Créez une branche feature
   ```bash
   git checkout -b feature/ma-fonctionnalite
   ```

2. Committez vos changements
   ```bash
   git commit -m "Ajout: description de la fonctionnalité"
   ```

3. Pushez vers la branche
   ```bash
   git push origin feature/ma-fonctionnalite
   ```

4. Créez une Pull Request

## 📞 Support

En cas de problème:

1. **Vérifiez les logs** de la console
2. **MongoDB ne se connecte pas?**
   - Vérifiez que MongoDB est lancé: `mongosh`
   - Vérifiez `MONGODB_URI` dans `.env`

3. **Erreur CORS?**
   - Vérifiez que `CLIENT_ORIGIN` correspond à votre app React
   - Vérifiez que le client envoie `credentials: 'include'`

4. **Authentification échouée?**
   - Vérifiez le JWT_SECRET dans `.env`
   - Vérifiez que les cookies sont activés

## 📄 Licence

Ce projet est sous licence **ISC**.

---

**Auteur:** Maxime Jumel  
**Dernière mise à jour:** 2026-12-16  
**Repository:** [GitHub](https://github.com/Ilaria-Digital-School/Projet.DeveloppeurWebFull.Maxime.Jumel.2026)
