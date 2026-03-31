import express from "express";
import { SiteController } from "../controllers/site.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";
import multer from "multer";
import path from "path";
import fs from "fs";

const siteRouter = express.Router();
const siteController = new SiteController();

// Configuration multer pour les sites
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
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

/**
 * @swagger
 * /api/sites:
 *   get:
 *     summary: Récupérer tous les sites
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des sites
 *       401:
 *         description: Non authentifié
 */
siteRouter.get("/", authenticate, siteController.getAllSites);

/**
 * @swagger
 * /api/sites/active:
 *   get:
 *     summary: Récupérer les sites actifs
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des sites actifs
 */
siteRouter.get("/active", authenticate, siteController.getActiveSites);

/**
 * @swagger
 * /api/sites/domain/{domain}:
 *   get:
 *     summary: Récupérer un site par domaine
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: domain
 *         required: true
 *         schema:
 *           type: string
 *         description: Domaine du site
 *     responses:
 *       200:
 *         description: Site trouvé
 *       404:
 *         description: Site non trouvé
 */
siteRouter.get("/domain/:domain", authenticate, siteController.getSiteByDomain);

/**
 * @swagger
 * /api/sites:
 *   post:
 *     summary: Créer un nouveau site avec upload d'images
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - domain
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nom du site
 *                 example: Site Principal KAZZI
 *               domain:
 *                 type: string
 *                 description: Domaine du site
 *                 example: kazzi-main.com
 *               description:
 *                 type: string
 *                 description: Description du site
 *                 example: Site web principal de la société KAZZI
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: Logo du site (image)
 *               favicon:
 *                 type: string
 *                 format: binary
 *                 description: Favicon du site (image)
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE, MAINTENANCE]
 *                 description: Statut du site
 *                 example: ACTIVE
 *               settings:
 *                 type: string
 *                 description: Configuration du site (JSON string)
 *                 example: '{"theme":"modern","primaryColor":"#007bff","language":"fr"}'
 *     responses:
 *       201:
 *         description: Site créé avec succès
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Domaine déjà utilisé
 */
siteRouter.post(
    "/",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    upload.fields([
        { name: "logo", maxCount: 1 },
        { name: "favicon", maxCount: 1 }
    ]),
    siteController.createSite
);

/**
 * @swagger
 * /api/sites/{id}:
 *   get:
 *     summary: Récupérer un site par ID
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du site
 *     responses:
 *       200:
 *         description: Site trouvé
 *       404:
 *         description: Site non trouvé
 */
siteRouter.get("/:id", authenticate, siteController.getSiteById);

/**
 * @swagger
 * /api/sites/{id}:
 *   put:
 *     summary: Mettre à jour un site avec upload d'images
 *     tags: [Sites]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               domain:
 *                 type: string
 *               description:
 *                 type: string
 *               logo:
 *                 type: string
 *                 format: binary
 *               favicon:
 *                 type: string
 *                 format: binary
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE, MAINTENANCE]
 *               settings:
 *                 type: string
 *                 description: Configuration du site (JSON string)
 *     responses:
 *       200:
 *         description: Site mis à jour
 *       404:
 *         description: Site non trouvé
 *       409:
 *         description: Domaine déjà utilisé
 */
siteRouter.put(
    "/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    upload.fields([
        { name: "logo", maxCount: 1 },
        { name: "favicon", maxCount: 1 }
    ]),
    siteController.updateSite
);

/**
 * @swagger
 * /api/sites/{id}/status:
 *   patch:
 *     summary: Changer le statut d'un site
 *     tags: [Sites]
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE, MAINTENANCE]
 *     responses:
 *       200:
 *         description: Statut modifié
 *       404:
 *         description: Site non trouvé
 */
siteRouter.patch("/:id/status", authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN), siteController.changeSiteStatus);

/**
 * @swagger
 * /api/sites/{id}:
 *   delete:
 *     summary: Supprimer un site
 *     tags: [Sites]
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
 *         description: Site supprimé
 *       404:
 *         description: Site non trouvé
 */
siteRouter.delete("/:id", authenticate, authorize(UserRole.SUPER_ADMIN), siteController.deleteSite);

export default siteRouter;
