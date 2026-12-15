# Modèle Conceptuel de Données (MCD)

## 📊 Architecture de la Base de Données MongoDB

### Diagramme MCD

```
┌─────────────────────────────────────────────────────────────────────┐
│                           UTILISATEUR (User)                         │
├─────────────────────────────────────────────────────────────────────┤
│ • pseudo (String, unique)                                            │
│ • email (String, unique)                                             │
│ • password (String, hashed)                                          │
│ • role (enum: user, admin, developper)                               │
│ • status (enum: active, inactive)                                    │
│ • emailVerified (Boolean)                                            │
│ • solde (Number)                    ◄─── Crédit utilisateur         │
│ • totalAcceptedRevenue (Number)     ◄─── 💰 Chiffre d'affaires      │
│ • orders[ ] (Array of Objects)      ◄─── Commandes                   │
│ • quoteRequests[ ] (Array)          ◄─── Demandes de devis          │
│ • ticketClient[ ] (Array)           ◄─── Tickets support            │
│ • createdAt, updatedAt              ◄─── Timestamps                  │
└─────────────────────────────────────────────────────────────────────┘
            │                                │
            │                                │
        1:N │                            1:N │
            │                                │
            ▼                                ▼
┌──────────────────────────────┐  ┌────────────────────────┐
│      CATÉGORIE (Category)    │  │   ARTICLE (Article)    │
├──────────────────────────────┤  ├────────────────────────┤
│ • name (String, unique)      │  │ • title (String)       │
│ • description (String)       │  │ • description (String) │
│ • icon (String)              │  │ • slogan (String)      │
│ • createdAt, updatedAt       │  │ • image (String)       │
└──────────────────────────────┘  │ • date (String)        │
            ▲                       │ • category → Category  │
            │                       │ • createdAt            │
            │ 1:N                   └────────────────────────┘
            │
┌──────────────────────────────┐  ┌────────────────────────────┐
│     SERVICE (Service)        │  │   PROJET (Project)         │
├──────────────────────────────┤  ├────────────────────────────┤
│ • name (String)              │  │ • title (String)           │
│ • description (String)       │  │ • description (String)     │
│ • category → Category        │  │ • imageUrl (String)        │
│ • createdAt, updatedAt       │  │ • projectType (String)     │
└──────────────────────────────┘  │ • client (String)          │
                                   │ • location (String)        │
                                   │ • budget (String)          │
                                   │ • duration (String)        │
                                   │ • result (String)          │
                                   │ • github (String)          │
                                   │ • category → Category      │
                                   │ • tags[ ] (Array)          │
                                   │ • createdAt                │
                                   └────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│          JOURNAL D'ACTIVITÉ (ActivityLog)                     │
├──────────────────────────────────────────────────────────────┤
│ • type (enum: security, auth, system, content, user)         │
│ • action (String)                                             │
│ • description (String)                                        │
│ • actor (String)                                              │
│ • metadata (Mixed)                                            │
│ • createdAt (Date)                                            │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│          NEWSLETTER (NewLetter)                                │
├──────────────────────────────────────────────────────────────┤
│ • email (String, unique)                                      │
│ • subscribed (Boolean)                                        │
│ • consentAt (Date)                                            │
│ • createdAt, updatedAt                                        │
└──────────────────────────────────────────────────────────────┘
```

---

## 📋 Descriptions des Entités

### 1. **UTILISATEUR (User)**
Représente tous les utilisateurs du système (clients, admins, développeurs).

| Champ | Type | Description |
|---|---|---|
| `pseudo` | String (unique) | Identifiant visible de l'utilisateur |
| `email` | String (unique) | Email de connexion |
| `password` | String | Hash bcrypt du mot de passe |
| `role` | Enum | `user`, `admin`, `developper` |
| `status` | Enum | `active`, `inactive` |
| `emailVerified` | Boolean | Vérification par email |
| `solde` | Number | Crédit/balance du compte |
| `totalAcceptedRevenue` | Number | 💰 **Chiffre d'affaires total accepté** |
| `orders[]` | Array | **Sous-collection** : commandes avec `{id, name, price, quantity, total_price, status, created_at}` |
| `quoteRequests[]` | Array | **Sous-collection** : demandes devis `{title, service, budget, status, ...}` |
| `ticketClient[]` | Array | **Sous-collection** : tickets support `{title, message, status, replies[]}` |

**Cardinalité** : 1 utilisateur = N commandes, N demandes devis, N tickets

---

### 2. **CATÉGORIE (Category)**
Catégories réutilisables pour les articles, projets et services.

| Champ | Type | Description |
|---|---|---|
| `name` | String (unique) | Nom de la catégorie (ex: "Web", "Mobile") |
| `description` | String | Description détaillée |
| `icon` | String | Icône Bootstrap Icons (ex: "bi-code-slash") |

**Cardinalité** : 1 catégorie = N articles, N projets, N services

**Index** : `unique: true, collation: {locale: fr, strength: 2}` (insensible à la casse)

---

### 3. **ARTICLE (Article)**
Articles de blog avec référence à une catégorie.

| Champ | Type | Description |
|---|---|---|
| `title` | String | Titre de l'article |
| `description` | String | Contenu complet (5000 car. max) |
| `slogan` | String | Résumé court pour la preview |
| `image` | String | URL de l'image |
| `date` | String | Date de publication |
| `category` | ObjectId → Category | **Clé étrangère** vers une catégorie |

**Cardinalité** : N articles → 1 catégorie

**Index** : `{createdAt: -1}`, `{category: 1, createdAt: -1}`

---

### 4. **PROJET (Project)**
Portfolio de projets réalisés avec référence à une catégorie.

| Champ | Type | Description |
|---|---|---|
| `title` | String | Nom du projet |
| `description` | String | Description détaillée |
| `imageUrl` | String | URL de la capture d'écran |
| `projectType` | String | Type (vitrine, e-commerce, app, etc.) |
| `client` | String | Nom du client |
| `location` | String | Lieu (Paris, Remote, etc.) |
| `budget` | String | Fourchette budgétaire |
| `duration` | String | Durée estimée |
| `result` | String | Résultats/impact |
| `github` | String | Lien GitHub ou site live |
| `category` | ObjectId → Category | **Clé étrangère** vers une catégorie |
| `tags[]` | Array | Tags techniques (React, Node.js, etc.) |

**Cardinalité** : N projets → 1 catégorie

**Index** : `{createdAt: -1}`, `{category: 1, createdAt: -1}`, `{tags: 1, createdAt: -1}`

---

### 5. **SERVICE (Service)**
Services proposés avec référence à une catégorie.

| Champ | Type | Description |
|---|---|---|
| `name` | String | Nom du service |
| `description` | String | Description complète |
| `category` | ObjectId → Category | **Clé étrangère** vers une catégorie |

**Cardinalité** : N services → 1 catégorie

---

### 6. **JOURNAL D'ACTIVITÉ (ActivityLog)**
Trace de tous les événements système, authentifications, modifications.

| Champ | Type | Description |
|---|---|---|
| `type` | Enum | `security`, `auth`, `system`, `content`, `user` |
| `action` | String | Action effectuée (ex: "Login", "Article créé") |
| `description` | String | Détails supplémentaires |
| `actor` | String | Qui a réalisé l'action (utilisateur ou "Système") |
| `metadata` | Mixed | Données JSON optionnelles |

**Cardinalité** : N logs (aucune relation directe avec User)

**Index** : `{createdAt: -1}` (pour les requêtes chronologiques)

---

### 7. **NEWSLETTER (NewLetter)**
Abonnés à la lettre d'information.

| Champ | Type | Description |
|---|---|---|
| `email` | String (unique) | Email de l'abonné |
| `subscribed` | Boolean | Statut d'abonnement |
| `consentAt` | Date | Date du consentement RGPD |

**Cardinalité** : Collection indépendante

---

## 🔗 Relations

| Relation | Type | Cardinalité | Description |
|---|---|---|---|
| User ↔ Orders | Embedding | 1 ↔ N | Sous-collection dans User |
| User ↔ QuoteRequests | Embedding | 1 ↔ N | Sous-collection dans User |
| User ↔ TicketClient | Embedding | 1 ↔ N | Sous-collection dans User |
| Category ↔ Article | ObjectId Reference | 1 ↔ N | Lien par `category` |
| Category ↔ Project | ObjectId Reference | 1 ↔ N | Lien par `category` |
| Category ↔ Service | ObjectId Reference | 1 ↔ N | Lien par `category` |

---

## 💾 Stratégies de Stockage

### **Embedding** (Sous-collections)
- **Orders**, **QuoteRequests**, **TicketClient** → intégrés dans User
- **Avantage** : Requête unique pour l'utilisateur + ses commandes
- **Inconvénient** : Document User peut devenir volumineux

### **Reference** (ObjectId)
- **Category** → Articles, Projets, Services la référencent
- **Avantage** : Déduplication, modification centralisée
- **Inconvénient** : Requires `.populate()` pour hydratation

---

## 📈 Chiffre d'Affaires (Revenue)

Le champ **`totalAcceptedRevenue`** dans User stocke le total des commandes avec statut **"Complété"** uniquement.

```javascript
// Calcul
totalAcceptedRevenue = sum(orders[status==="Complété"].total_price)

// Mise à jour
// Automatiquement quand POST /api/orders/:orderId/status passe en "Complété"
```

**Exemple** :
- 3 commandes complétées : 1000€, 2000€, 500€
- totalAcceptedRevenue = 3500€

---

## 🔐 Indices et Performance

```javascript
// User
unique: { email: 1, pseudo: 1 }
index: { role: 1, status: 1, createdAt: -1 }

// Category
unique: { name: 1 } (avec collation)

// Article & Project
index: { createdAt: -1 }
index: { category: 1, createdAt: -1 }

// Project (spécifique)
index: { tags: 1, createdAt: -1 }

// ActivityLog
index: { createdAt: -1 }
```

---

## 📌 Résumé Structure

| Collection | Documents | Clés Externes | Embeds | Statut |
|---|---|---|---|---|
| **users** | 1:N | — | orders, quoteRequests, ticketClient | ✅ |
| **categories** | 1:N | — | — | ✅ |
| **articles** | 1:N | category | — | ✅ |
| **projects** | 1:N | category | — | ✅ |
| **services** | 1:N | category | — | ✅ |
| **activitylogs** | N | — | — | ✅ |
| **newsletters** | 1:N | — | — | ✅ |

**Total : 7 collections principales**
