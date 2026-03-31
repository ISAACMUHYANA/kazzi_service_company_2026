# KAZZI Service API

KAZZI sera une société dédiée à la promotion de la coopération dans divers secteurs clés, chacun ayant sa propre coopérative.

## 🚀 Installation

### 1. Cloner le projet et installer les dépendances

```bash
npm install
```

### 2. Installer toutes les dépendances nécessaires

```bash
# Dépendances Swagger
npm install swagger-ui-express swagger-jsdoc
npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc

# Dépendances TypeORM et PostgreSQL
npm install typeorm pg dotenv reflect-metadata
npm install --save-dev @types/node
```

## 🗄️ Configuration de la base de données

### 1. Configurer PostgreSQL

Assurez-vous que PostgreSQL est installé et en cours d'exécution sur votre machine.

### 2. Configurer les variables d'environnement

Copiez le fichier `.env.example` vers `.env` et modifiez les valeurs:

```bash
cp .env.example .env
```

Éditez `.env` avec vos informations de connexion:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=root
DB_NAME=kazzi_db

PORT=3000
NODE_ENV=development

JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=24h
```

**Remplacez:**
- `DB_USERNAME` par votre nom d'utilisateur PostgreSQL
- `DB_PASSWORD` par votre mot de passe PostgreSQL
- `DB_NAME` par le nom de votre base de données

### 3. Créer la base de données

```bash
# Créer la base de données PostgreSQL
createdb kazzi_db
```

Ou via psql:
```sql
CREATE DATABASE kazzi_db;
```

### 4. Démarrer le serveur

TypeORM créera automatiquement les tables au démarrage en mode développement (grâce à `synchronize: true`).

```bash
npm run dev
```

**Note:** En production, utilisez les migrations TypeORM au lieu de `synchronize`.

## 🏃 Démarrage

### Mode développement (avec hot-reload)
```bash
npm run dev
```

### Mode production
```bash
# Compiler TypeScript
npm run build

# Démarrer le serveur
npm start
```

## 📚 Documentation API

Une fois le serveur démarré, accédez à la documentation Swagger à l'adresse:

**http://localhost:3000/api-docs**

## 📁 Structure du projet

```
kazzi_service_api/
├── src/
│   ├── config/
│   │   ├── database.ts            # Configuration TypeORM
│   │   └── swagger.ts             # Configuration Swagger
│   ├── entities/
│   │   ├── User.ts                # Entité User
│   │   ├── Cooperative.ts         # Entité Cooperative
│   │   └── CooperativeMember.ts   # Entité CooperativeMember
│   ├── routes/
│   │   ├── router.ts              # Routes générales
│   │   └── cooperative.routes.ts # Routes des coopératives
│   └── index.ts                   # Point d'entrée
├── .env                           # Variables d'environnement
├── .env.example                   # Exemple de variables d'environnement
├── package.json
├── tsconfig.json
└── README.md
```

## 🗃️ Modèles de données

### User (Utilisateur)
- `id`: UUID
- `email`: String (unique)
- `name`: String
- `password`: String
- `role`: ADMIN | MANAGER | MEMBER

### Cooperative (Coopérative)
- `id`: UUID
- `name`: String
- `sector`: AGRICULTURE | COMMERCE | ARTISANAT | TRANSPORT | EDUCATION | SANTE | TECHNOLOGIE | AUTRE
- `description`: String (optionnel)
- `address`: String (optionnel)
- `phone`: String (optionnel)
- `email`: String (optionnel)

### CooperativeMember (Membre de coopérative)
- Relation entre User et Cooperative
- `status`: ACTIVE | INACTIVE | SUSPENDED

## 🛠️ Commandes TypeORM utiles

```bash
# Créer une nouvelle migration
npm run typeorm migration:generate -- -n NomDeLaMigration

# Exécuter les migrations
npm run typeorm migration:run

# Annuler la dernière migration
npm run typeorm migration:revert

# Afficher les migrations
npm run typeorm migration:show
```

**Note:** En développement, `synchronize: true` crée automatiquement les tables. En production, utilisez les migrations.

## 📝 Ajouter de la documentation Swagger

Pour documenter vos endpoints, utilisez les commentaires JSDoc avec la syntaxe `@swagger`:

```typescript
/**
 * @swagger
 * /api/example:
 *   post:
 *     summary: Description de l'endpoint
 *     tags: [NomDuTag]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Ressource créée
 */
router.post("/api/example", async (req, res) => {
    // Votre code ici
});
```

## 🧪 Endpoints disponibles

### Health Check
- `GET /` - Vérifier que l'API fonctionne

### Coopératives
- `GET /api/cooperatives` - Récupérer toutes les coopératives
- `POST /api/cooperatives` - Créer une nouvelle coopérative
- `GET /api/cooperatives/:id` - Récupérer une coopérative par ID

## 👤 Auteur

ISAACMUHYANA

## 📄 Licence

ISC
