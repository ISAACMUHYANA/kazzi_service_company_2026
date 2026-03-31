import express from "express";
import { BlogController } from "../controllers/blog.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";
import multer from "multer";
import path from "path";
import fs from "fs";

const blogRouter = express.Router();
const blogController = new BlogController();

// Configuration multer
const uploadDir = path.join(process.cwd(), "uploads", "images");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, "_");
        cb(null, `${sanitizedName}-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Type de fichier non autorisé: ${file.mimetype}`));
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ==================== BLOG POSTS ROUTES ====================

/**
 * @swagger
 * /api/blog/posts:
 *   get:
 *     summary: Récupérer tous les articles (admin)
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des articles
 */
blogRouter.get("/posts", authenticate, blogController.getAllBlogPosts);

/**
 * @swagger
 * /api/blog/posts/published:
 *   get:
 *     summary: Récupérer les articles publiés (public)
 *     tags: [Blog]
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des articles publiés
 */
blogRouter.get("/posts/published", blogController.getPublishedBlogPosts);

/**
 * @swagger
 * /api/blog/posts/featured/{siteId}:
 *   get:
 *     summary: Récupérer les articles en vedette
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *     responses:
 *       200:
 *         description: Articles en vedette
 */
blogRouter.get("/posts/featured/:siteId", blogController.getFeaturedPosts);

/**
 * @swagger
 * /api/blog/posts/slug/{slug}:
 *   get:
 *     summary: Récupérer un article par slug
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article trouvé
 */
blogRouter.get("/posts/slug/:slug", blogController.getBlogPostBySlug);

/**
 * @swagger
 * /api/blog/posts/tag/{tagId}:
 *   get:
 *     summary: Récupérer les articles par tag
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Articles trouvés
 */
blogRouter.get("/posts/tag/:tagId", blogController.getPostsByTag);

/**
 * @swagger
 * /api/blog/posts:
 *   post:
 *     summary: Créer un article de blog
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - slug
 *               - content
 *               - siteId
 *             properties:
 *               title:
 *                 type: string
 *                 description: Titre de l'article
 *                 example: Mon premier article
 *               slug:
 *                 type: string
 *                 description: URL slug
 *                 example: mon-premier-article
 *               excerpt:
 *                 type: string
 *                 description: Résumé de l'article
 *               content:
 *                 type: string
 *                 description: Contenu complet (HTML)
 *               siteId:
 *                 type: string
 *                 description: ID du site
 *               categoryId:
 *                 type: string
 *                 description: ID de la catégorie
 *               featuredImage:
 *                 type: string
 *                 format: binary
 *                 description: Image mise en avant
 *               status:
 *                 type: string
 *                 enum: [DRAFT, PUBLISHED, ARCHIVED]
 *                 default: DRAFT
 *               allowComments:
 *                 type: boolean
 *                 default: true
 *               isFeatured:
 *                 type: boolean
 *                 default: false
 *               tagNames:
 *                 type: string
 *                 description: Tags (JSON array)
 *                 example: '["tech","innovation"]'
 *               seo:
 *                 type: string
 *                 description: SEO (JSON)
 *     responses:
 *       201:
 *         description: Article créé
 */
blogRouter.post(
    "/posts",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    upload.single("featuredImage"),
    blogController.createBlogPost
);

/**
 * @swagger
 * /api/blog/posts/{id}:
 *   get:
 *     summary: Récupérer un article par ID
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article trouvé
 */
blogRouter.get("/posts/:id", authenticate, blogController.getBlogPostById);

/**
 * @swagger
 * /api/blog/posts/{id}:
 *   put:
 *     summary: Mettre à jour un article
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Article mis à jour
 */
blogRouter.put(
    "/posts/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    upload.single("featuredImage"),
    blogController.updateBlogPost
);

/**
 * @swagger
 * /api/blog/posts/{id}/publish:
 *   patch:
 *     summary: Publier un article
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article publié
 */
blogRouter.patch(
    "/posts/:id/publish",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    blogController.publishBlogPost
);

/**
 * @swagger
 * /api/blog/posts/{id}/archive:
 *   patch:
 *     summary: Archiver un article
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article archivé
 */
blogRouter.patch(
    "/posts/:id/archive",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    blogController.archiveBlogPost
);

/**
 * @swagger
 * /api/blog/posts/{id}:
 *   delete:
 *     summary: Supprimer un article
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Article supprimé
 */
blogRouter.delete(
    "/posts/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    blogController.deleteBlogPost
);

// ==================== CATEGORIES ROUTES ====================

/**
 * @swagger
 * /api/blog/categories:
 *   get:
 *     summary: Récupérer toutes les catégories
 *     tags: [Blog]
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des catégories
 */
blogRouter.get("/categories", blogController.getAllCategories);

/**
 * @swagger
 * /api/blog/categories:
 *   post:
 *     summary: Créer une catégorie
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *               - siteId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Technologie
 *               slug:
 *                 type: string
 *                 example: technologie
 *               description:
 *                 type: string
 *               color:
 *                 type: string
 *                 example: "#007bff"
 *               icon:
 *                 type: string
 *               order:
 *                 type: integer
 *               siteId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Catégorie créée
 */
blogRouter.post(
    "/categories",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    blogController.createCategory
);

/**
 * @swagger
 * /api/blog/categories/{id}:
 *   get:
 *     summary: Récupérer une catégorie par ID
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Catégorie trouvée
 */
blogRouter.get("/categories/:id", blogController.getCategoryById);

/**
 * @swagger
 * /api/blog/categories/{id}:
 *   put:
 *     summary: Mettre à jour une catégorie
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Catégorie mise à jour
 */
blogRouter.put(
    "/categories/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    blogController.updateCategory
);

/**
 * @swagger
 * /api/blog/categories/{id}:
 *   delete:
 *     summary: Supprimer une catégorie
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Catégorie supprimée
 */
blogRouter.delete(
    "/categories/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    blogController.deleteCategory
);

// ==================== TAGS ROUTES ====================

/**
 * @swagger
 * /api/blog/tags:
 *   get:
 *     summary: Récupérer tous les tags
 *     tags: [Blog]
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des tags
 */
blogRouter.get("/tags", blogController.getAllTags);

/**
 * @swagger
 * /api/blog/tags:
 *   post:
 *     summary: Créer un tag
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *               - siteId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Innovation
 *               slug:
 *                 type: string
 *                 example: innovation
 *               color:
 *                 type: string
 *                 example: "#28a745"
 *               siteId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tag créé
 */
blogRouter.post(
    "/tags",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    blogController.createTag
);

/**
 * @swagger
 * /api/blog/tags/{id}:
 *   get:
 *     summary: Récupérer un tag par ID
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tag trouvé
 */
blogRouter.get("/tags/:id", blogController.getTagById);

/**
 * @swagger
 * /api/blog/tags/{id}:
 *   put:
 *     summary: Mettre à jour un tag
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Tag mis à jour
 */
blogRouter.put(
    "/tags/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    blogController.updateTag
);

/**
 * @swagger
 * /api/blog/tags/{id}:
 *   delete:
 *     summary: Supprimer un tag
 *     tags: [Blog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Tag supprimé
 */
blogRouter.delete(
    "/tags/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    blogController.deleteTag
);

export default blogRouter;
