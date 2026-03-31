# 📚 KAZZI Service API - Documentation

## 🌐 Vue d'ensemble

API d'administration multi-site pour gérer plusieurs sites web et leurs contenus.

**URL de base:** `http://localhost:3000`  
**Documentation Swagger:** `http://localhost:3000/api-docs`

---

## 🔐 Authentification

### 1. Se connecter

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@gmail.com",
  "password": "admin"
}
```

**Réponse:**
```json
{
  "message": "Connexion réussie",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "admin@gmail.com",
    "role": "SUPER_ADMIN"
  }
}
```

### 2. Utiliser le token

Ajoutez le token dans l'en-tête de toutes vos requêtes protégées :

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🏢 Gestion des Sites

### Créer un site avec logo

```http
POST /api/sites
Authorization: Bearer <token>
Content-Type: multipart/form-data

name: Site Principal KAZZI
domain: kazzi-main.com
description: Site web principal de la société
logo: [fichier image]
favicon: [fichier image]
status: ACTIVE
settings: {"theme":"modern","primaryColor":"#007bff","language":"fr"}
```

### Lister tous les sites

```http
GET /api/sites
Authorization: Bearer <token>
```

---

## 📄 Gestion des Pages

### Créer une page

```http
POST /api/pages
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: À propos de nous
slug: a-propos
excerpt: Découvrez notre histoire et notre mission
content: <h1>À propos</h1><p>Contenu de la page...</p>
siteId: uuid-du-site
featuredImage: [fichier image]
status: DRAFT
order: 1
template: page-full-width
isHomePage: false
seo: {"metaTitle":"À propos - KAZZI","metaDescription":"Découvrez notre histoire"}
```

**Champs requis:**
- `title` - Titre de la page
- `slug` - URL slug (unique par site)
- `content` - Contenu de la page
- `siteId` - ID du site

**Champs optionnels:**
- `excerpt` - Résumé
- `featuredImage` - Image mise en avant
- `status` - DRAFT | PUBLISHED | ARCHIVED (défaut: DRAFT)
- `order` - Ordre d'affichage (défaut: 0)
- `template` - Template personnalisé
- `isHomePage` - Page d'accueil (défaut: false)
- `parentId` - ID page parent (hiérarchie)
- `seo` - Métadonnées SEO (JSON string)

### Lister les pages d'un site

```http
GET /api/pages?siteId=uuid-du-site
Authorization: Bearer <token>
```

### Récupérer une page par slug

```http
GET /api/pages/slug/a-propos?siteId=uuid-du-site
```

### Publier une page

```http
PATCH /api/pages/{id}/publish
Authorization: Bearer <token>
```

### Définir comme page d'accueil

```http
PATCH /api/pages/{id}/set-home
Authorization: Bearer <token>
Content-Type: application/json

{
  "siteId": "uuid-du-site"
}
```

### Mettre à jour une page

```http
PUT /api/pages/{id}
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: À propos de nous (modifié)
content: <h1>Nouveau contenu</h1>
status: PUBLISHED
```

### Supprimer une page

```http
DELETE /api/pages/{id}
Authorization: Bearer <token>
```

---

## 📤 Upload de fichiers

### Upload d'une image

```http
POST /api/upload/single
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [votre fichier]
```

**Réponse:**
```json
{
  "message": "Fichier uploadé avec succès",
  "data": {
    "filename": "mon_image-1234567890-123456789.jpg",
    "url": "/uploads/images/mon_image-1234567890-123456789.jpg",
    "size": 245678
  }
}
```

### Upload multiple

```http
POST /api/upload/multiple
Authorization: Bearer <token>
Content-Type: multipart/form-data

files: [fichier1, fichier2, ...]
```

### Lister les fichiers

```http
GET /api/upload/files?folder=images
Authorization: Bearer <token>
```

---

## 🔑 Permissions par rôle

| Rôle | Sites | Pages | Upload | Users |
|------|-------|-------|--------|-------|
| **SUPER_ADMIN** | ✅ Tout | ✅ Tout | ✅ Tout | ✅ Tout |
| **ADMIN** | ✅ CRUD | ✅ CRUD | ✅ Upload/Delete | ✅ CRUD |
| **MANAGER** | ✅ Lecture | ✅ CRUD | ✅ Upload | ❌ |
| **MEMBER** | ✅ Lecture | ✅ Lecture | ❌ | ❌ |

---

## 📊 Structure des données

### SEO Object
```json
{
  "metaTitle": "Titre SEO",
  "metaDescription": "Description pour les moteurs de recherche",
  "metaKeywords": "mot-clé1, mot-clé2",
  "ogImage": "/uploads/images/og-image.jpg"
}
```

### Settings Object (Site)
```json
{
  "theme": "modern",
  "primaryColor": "#007bff",
  "secondaryColor": "#6c757d",
  "language": "fr",
  "timezone": "Europe/Paris",
  "seo": {
    "metaTitle": "KAZZI",
    "metaDescription": "Description du site"
  },
  "social": {
    "facebook": "https://facebook.com/kazzi",
    "twitter": "https://twitter.com/kazzi"
  },
  "contact": {
    "email": "contact@kazzi.com",
    "phone": "+243 XXX XXX XXX"
  }
}
```

---

## 🎯 Exemples d'utilisation

### Workflow complet : Créer un site avec une page

```bash
# 1. Se connecter
POST /api/auth/login
{
  "email": "admin@gmail.com",
  "password": "admin"
}
# Récupérer le token

# 2. Créer un site
POST /api/sites
Authorization: Bearer <token>
name: Mon Site
domain: mon-site.com

# 3. Récupérer l'ID du site créé

# 4. Créer une page d'accueil
POST /api/pages
Authorization: Bearer <token>
title: Accueil
slug: accueil
content: <h1>Bienvenue</h1>
siteId: <id-du-site>
isHomePage: true
status: PUBLISHED

# 5. Publier le site
PATCH /api/sites/<id-du-site>/status
status: ACTIVE
```

---

## 🐛 Codes d'erreur

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 204 | Supprimé avec succès |
| 400 | Données invalides |
| 401 | Non authentifié |
| 403 | Non autorisé |
| 404 | Ressource non trouvée |
| 409 | Conflit (ex: slug déjà utilisé) |
| 500 | Erreur serveur |

---

## 📝 Notes importantes

1. **Slugs uniques** : Les slugs doivent être uniques par site
2. **Format JSON** : Les champs `seo` et `settings` doivent être au format JSON string
3. **Images** : Taille max 5MB, formats acceptés: jpg, png, gif, webp, svg
4. **Hiérarchie** : Les pages peuvent avoir des pages enfants via `parentId`
5. **Page d'accueil** : Une seule page d'accueil par site

---

## 🚀 Pour démarrer

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer .env
cp .env.example .env

# 3. Démarrer le serveur
npm run dev

# 4. Accéder à Swagger
http://localhost:3000/api-docs
```

---

## 📞 Support

Pour toute question, consultez la documentation Swagger interactive à `http://localhost:3000/api-docs`
