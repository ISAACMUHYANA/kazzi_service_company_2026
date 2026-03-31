# Architecture MVC - Kazzi Service API

## Structure du Projet

```
src/
├── config/              # Configuration de l'application
│   ├── database.ts      # Configuration TypeORM
│   └── swagger.ts       # Configuration Swagger
│
├── models/              # Modèles de données (Entités TypeORM)
│   ├── User.model.ts
│   ├── Cooperative.model.ts
│   ├── CooperativeMember.model.ts
│   └── index.ts         # Export centralisé des models
│
├── services/            # Logique métier
│   ├── user.service.ts
│   └── cooperative.service.ts
│
├── controllers/         # Contrôleurs (gestion des requêtes HTTP)
│   ├── user.controller.ts
│   └── cooperative.controller.ts
│
├── routes/              # Définition des routes
│   ├── user.routes.ts
│   ├── cooperative.routes.ts
│   └── router.ts
│
└── index.ts             # Point d'entrée de l'application
```

## Pattern MVC

### **Models** (Modèles)
- Définissent la structure des données
- Entités TypeORM avec décorateurs
- Relations entre les entités
- Enums pour les types

**Exemple:** `User.model.ts`, `Cooperative.model.ts`

### **Services** (Logique Métier)
- Contiennent la logique métier
- Interagissent avec la base de données via les repositories TypeORM
- Méthodes réutilisables (CRUD operations)
- Validation et transformation des données

**Exemple:** `UserService`, `CooperativeService`

### **Controllers** (Contrôleurs)
- Gèrent les requêtes HTTP
- Appellent les services appropriés
- Formatent les réponses
- Gèrent les erreurs HTTP

**Exemple:** `UserController`, `CooperativeController`

### **Routes**
- Définissent les endpoints de l'API
- Associent les URLs aux méthodes des contrôleurs
- Documentation Swagger

**Exemple:** `user.routes.ts`, `cooperative.routes.ts`

## Flux de Données

```
Client Request
    ↓
Route (user.routes.ts)
    ↓
Controller (user.controller.ts)
    ↓
Service (user.service.ts)
    ↓
Model/Repository (User.model.ts)
    ↓
Database (PostgreSQL)
    ↓
Response au Client
```

## Avantages de cette Architecture

1. **Séparation des responsabilités**: Chaque couche a un rôle bien défini
2. **Maintenabilité**: Code plus facile à maintenir et à déboguer
3. **Testabilité**: Chaque couche peut être testée indépendamment
4. **Réutilisabilité**: Les services peuvent être réutilisés par différents contrôleurs
5. **Scalabilité**: Facile d'ajouter de nouvelles fonctionnalités

## Exemples d'Utilisation

### Ajouter une nouvelle entité

1. **Créer le Model** dans `models/`
2. **Créer le Service** dans `services/`
3. **Créer le Controller** dans `controllers/`
4. **Créer les Routes** dans `routes/`
5. **Enregistrer les routes** dans `index.ts`

### Ajouter une nouvelle fonctionnalité

1. Ajouter la méthode dans le **Service**
2. Ajouter la méthode dans le **Controller**
3. Ajouter la route correspondante

## API Endpoints

### Users
- `GET /api/users` - Liste tous les utilisateurs
- `GET /api/users/:id` - Récupère un utilisateur
- `POST /api/users` - Crée un utilisateur
- `PUT /api/users/:id` - Met à jour un utilisateur
- `DELETE /api/users/:id` - Supprime un utilisateur

### Cooperatives
- `GET /api/cooperatives` - Liste toutes les coopératives
- `GET /api/cooperatives/:id` - Récupère une coopérative
- `POST /api/cooperatives` - Crée une coopérative
- `PUT /api/cooperatives/:id` - Met à jour une coopérative
- `DELETE /api/cooperatives/:id` - Supprime une coopérative

## Documentation API

La documentation Swagger est disponible à: `http://localhost:3000/api-docs`
