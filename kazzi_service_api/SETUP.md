# 🚀 Guide de configuration rapide - KAZZI Service API

## Étape par étape pour démarrer le projet

### ✅ Étape 1: Installer les dépendances

```bash
npm install swagger-ui-express swagger-jsdoc typeorm pg dotenv reflect-metadata
npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc @types/node
```

### ✅ Étape 2: Configurer PostgreSQL

1. **Vérifier que PostgreSQL est installé:**
   ```bash
   psql --version
   ```

2. **Se connecter à PostgreSQL:**
   ```bash
   psql -U postgres
   ```

3. **Créer la base de données:**
   ```sql
   CREATE DATABASE kazzi_db;
   \q
   ```

### ✅ Étape 3: Configurer les variables d'environnement

1. **Éditer le fichier `.env`** avec vos informations:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=votre_mot_de_passe
   DB_NAME=kazzi_db
   
   PORT=3000
   NODE_ENV=development
   
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=24h
   ```

### ✅ Étape 4: Démarrer le serveur

```bash
npm run dev
```

**Note:** TypeORM créera automatiquement les tables au démarrage (synchronize: true en dev).

### ✅ Étape 5: Tester l'API

1. **Ouvrir la documentation Swagger:**
   - http://localhost:3000/api-docs

2. **Tester l'endpoint de santé:**
   - http://localhost:3000/

3. **Tester les endpoints des coopératives:**
   - GET http://localhost:3000/api/cooperatives
   - POST http://localhost:3000/api/cooperatives

---

## 🎯 Commandes utiles

```bash
# Redémarrer le serveur en dev
npm run dev

# Compiler le projet
npm run build

# Démarrer en production
npm start
```

---

## ❓ Problèmes courants

### Erreur de connexion PostgreSQL
- Vérifiez que PostgreSQL est démarré
- Vérifiez vos identifiants dans `.env`
- Vérifiez que la base de données existe

### Erreur "Cannot find module"
- Exécutez `npm install` pour installer toutes les dépendances
- Vérifiez que tous les packages TypeORM sont installés

### Le serveur ne démarre pas
- Vérifiez que le port 3000 n'est pas déjà utilisé
- Vérifiez les logs d'erreur dans le terminal
