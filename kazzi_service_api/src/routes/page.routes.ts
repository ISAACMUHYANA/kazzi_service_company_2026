import express from "express";
import { PageController } from "../controllers/page.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";
import multer from "multer";
import path from "path";
import fs from "fs";

const pageRouter = express.Router();
const pageController = new PageController();

// Configuration multer pour les pages
const uploadDir = path.join(process.cwd(), "uploads", "images");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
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

/**
 * @swagger
 * /api/pages:
 *   get:
 *     summary: Récupérer toutes les pages (admin)
 *     tags: [Pages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *         description: Filtrer les pages par site (optionnel)
 *         example: uuid-du-site
 *     responses:
 *       200:
 *         description: Liste des pages récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 total:
 *                   type: integer
 *       401:
 *         description: Non authentifié
 */
pageRouter.get("/", authenticate, pageController.getAllPages);

/**
 * @swagger
 * /api/pages/published:
 *   get:
 *     summary: Récupérer les pages publiées (public)
 *     tags: [Pages]
 *     description: Endpoint public pour récupérer uniquement les pages publiées
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *         description: Filtrer les pages par site (optionnel)
 *         example: uuid-du-site
 *     responses:
 *       200:
 *         description: Liste des pages publiées récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 */
pageRouter.get("/published", pageController.getPublishedPages);

/**
 * @swagger
 * /api/pages/slug/{slug}:
 *   get:
 *     summary: Récupérer une page par slug
 *     tags: [Pages]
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
 *         description: Page trouvée
 *       404:
 *         description: Page non trouvée
 */
pageRouter.get("/slug/:slug", pageController.getPageBySlug);

/**
 * @swagger
 * /api/pages/home/{siteId}:
 *   get:
 *     summary: Récupérer la page d'accueil d'un site
 *     tags: [Pages]
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Page d'accueil trouvée
 *       404:
 *         description: Page d'accueil non trouvée
 */
pageRouter.get("/home/:siteId", pageController.getHomePage);

/**
 * @swagger
 * /api/pages:
 *   post:
 *     summary: Créer une nouvelle page
 *     tags: [Pages]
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
 *                 description: Titre de la page
 *                 example: À propos de nous
 *               slug:
 *                 type: string
 *                 description: URL slug (unique par site)
 *                 example: a-propos
 *               excerpt:
 *                 type: string
 *                 description: Résumé/extrait de la page
 *                 example: Découvrez notre histoire et notre mission
 *               content:
 *                 type: string
 *                 description: Contenu complet de la page (HTML accepté)
 *                 example: <h1>À propos</h1><p>Contenu de la page...</p>
 *               siteId:
 *                 type: string
 *                 description: ID du site auquel appartient la page
 *                 example: uuid-du-site
 *               featuredImage:
 *                 type: string
 *                 format: binary
 *                 description: Image mise en avant de la page
 *               status:
 *                 type: string
 *                 enum: [DRAFT, PUBLISHED, ARCHIVED]
 *                 description: Statut de la page
 *                 default: DRAFT
 *                 example: DRAFT
 *               order:
 *                 type: integer
 *                 description: Ordre d'affichage (0 = premier)
 *                 default: 0
 *                 example: 1
 *               template:
 *                 type: string
 *                 description: Template personnalisé à utiliser
 *                 example: page-full-width
 *               isHomePage:
 *                 type: boolean
 *                 description: Définir comme page d'accueil du site
 *                 default: false
 *                 example: false
 *               parentId:
 *                 type: string
 *                 description: ID de la page parent (pour hiérarchie)
 *                 example: uuid-page-parent
 *               seo:
 *                 type: string
 *                 description: Paramètres SEO au format JSON
 *                 example: '{"metaTitle":"À propos - KAZZI","metaDescription":"Découvrez notre histoire","metaKeywords":"kazzi, coopérative","ogImage":"/uploads/og-image.jpg"}'
 *     responses:
 *       201:
 *         description: Page créée avec succès
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Slug déjà utilisé pour ce site
 *       401:
 *         description: Non authentifié
 */
pageRouter.post(
    "/",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    upload.single("featuredImage"),
    pageController.createPage
);

/**
 * @swagger
 * /api/pages/{id}:
 *   get:
 *     summary: Récupérer une page par ID
 *     tags: [Pages]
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
 *         description: Page trouvée
 *       404:
 *         description: Page non trouvée
 */
pageRouter.get("/:id", authenticate, pageController.getPageById);

/**
 * @swagger
 * /api/pages/{id}:
 *   put:
 *     summary: Mettre à jour une page
 *     tags: [Pages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la page à modifier
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Titre de la page
 *                 example: À propos de nous
 *               slug:
 *                 type: string
 *                 description: URL slug (unique par site)
 *                 example: a-propos
 *               excerpt:
 *                 type: string
 *                 description: Résumé/extrait de la page
 *                 example: Découvrez notre histoire
 *               content:
 *                 type: string
 *                 description: Contenu complet de la page (HTML accepté)
 *                 example: <h1>À propos</h1><p>Contenu...</p>
 *               siteId:
 *                 type: string
 *                 description: ID du site (requis si slug modifié)
 *               featuredImage:
 *                 type: string
 *                 format: binary
 *                 description: Nouvelle image mise en avant
 *               status:
 *                 type: string
 *                 enum: [DRAFT, PUBLISHED, ARCHIVED]
 *                 description: Statut de la page
 *                 example: PUBLISHED
 *               order:
 *                 type: integer
 *                 description: Ordre d'affichage
 *                 example: 2
 *               template:
 *                 type: string
 *                 description: Template personnalisé
 *                 example: page-full-width
 *               isHomePage:
 *                 type: boolean
 *                 description: Définir comme page d'accueil
 *                 example: false
 *               parentId:
 *                 type: string
 *                 description: ID de la page parent
 *               seo:
 *                 type: string
 *                 description: Paramètres SEO (JSON string)
 *                 example: '{"metaTitle":"À propos","metaDescription":"Description"}'
 *     responses:
 *       200:
 *         description: Page mise à jour avec succès
 *       404:
 *         description: Page non trouvée
 *       409:
 *         description: Slug déjà utilisé
 *       401:
 *         description: Non authentifié
 */
pageRouter.put(
    "/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    upload.single("featuredImage"),
    pageController.updatePage
);

/**
 * @swagger
 * /api/pages/{id}/publish:
 *   patch:
 *     summary: Publier une page
 *     tags: [Pages]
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
 *         description: Page publiée
 */
pageRouter.patch(
    "/:id/publish",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    pageController.publishPage
);

/**
 * @swagger
 * /api/pages/{id}/archive:
 *   patch:
 *     summary: Archiver une page
 *     tags: [Pages]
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
 *         description: Page archivée
 */
pageRouter.patch(
    "/:id/archive",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    pageController.archivePage
);

/**
 * @swagger
 * /api/pages/{id}/set-home:
 *   patch:
 *     summary: Définir comme page d'accueil
 *     tags: [Pages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - siteId
 *             properties:
 *               siteId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Page définie comme page d'accueil
 */
pageRouter.patch(
    "/:id/set-home",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    pageController.setAsHomePage
);

/**
 * @swagger
 * /api/pages/{id}:
 *   delete:
 *     summary: Supprimer une page
 *     tags: [Pages]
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
 *         description: Page supprimée
 */
pageRouter.delete(
    "/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    pageController.deletePage
);

export default pageRouter;
