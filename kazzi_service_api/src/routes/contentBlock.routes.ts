import express from "express";
import { ContentBlockController } from "../controllers/contentBlock.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";

const contentBlockRouter = express.Router();
const controller = new ContentBlockController();

// ==================== CONTENT BLOCKS ROUTES ====================

/**
 * @swagger
 * /api/blocks:
 *   get:
 *     summary: Récupérer tous les blocs de contenu
 *     tags: [Content Blocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des blocs
 */
contentBlockRouter.get("/", authenticate, controller.getAllBlocks);

/**
 * @swagger
 * /api/blocks/active/{siteId}:
 *   get:
 *     summary: Récupérer les blocs actifs d'un site
 *     tags: [Content Blocks]
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blocs actifs
 */
contentBlockRouter.get("/active/:siteId", controller.getActiveBlocks);

/**
 * @swagger
 * /api/blocks/global/{siteId}:
 *   get:
 *     summary: Récupérer les blocs globaux d'un site
 *     tags: [Content Blocks]
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blocs globaux
 */
contentBlockRouter.get("/global/:siteId", controller.getGlobalBlocks);

/**
 * @swagger
 * /api/blocks/identifier/{identifier}:
 *   get:
 *     summary: Récupérer un bloc par identifiant
 *     tags: [Content Blocks]
 *     parameters:
 *       - in: path
 *         name: identifier
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Bloc trouvé
 */
contentBlockRouter.get("/identifier/:identifier", controller.getBlockByIdentifier);

/**
 * @swagger
 * /api/blocks/tag/{tag}:
 *   get:
 *     summary: Récupérer les blocs par tag
 *     tags: [Content Blocks]
 *     parameters:
 *       - in: path
 *         name: tag
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blocs trouvés
 */
contentBlockRouter.get("/tag/:tag", controller.getBlocksByTag);

/**
 * @swagger
 * /api/blocks/category/{category}:
 *   get:
 *     summary: Récupérer les blocs par catégorie
 *     tags: [Content Blocks]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Blocs trouvés
 */
contentBlockRouter.get("/category/:category", controller.getBlocksByCategory);

/**
 * @swagger
 * /api/blocks:
 *   post:
 *     summary: Créer un bloc de contenu
 *     tags: [Content Blocks]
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
 *               - identifier
 *               - type
 *               - siteId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Header Principal
 *               identifier:
 *                 type: string
 *                 example: header-main
 *               type:
 *                 type: string
 *                 enum: [TEXT, HTML, IMAGE, IMAGE_TEXT, VIDEO, GALLERY, SLIDER, CTA, TESTIMONIAL, FAQ, TEAM_MEMBER, FEATURE, STATS, CONTACT_INFO, SOCIAL_LINKS, FORM, MAP, CUSTOM]
 *                 example: TEXT
 *               description:
 *                 type: string
 *               content:
 *                 type: object
 *                 example: {"title":"Bienvenue","text":"Contenu du bloc"}
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *                 default: ACTIVE
 *               isGlobal:
 *                 type: boolean
 *                 default: false
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["header","navigation"]
 *               category:
 *                 type: string
 *                 example: Navigation
 *               styles:
 *                 type: object
 *               siteId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Bloc créé
 */
contentBlockRouter.post(
    "/",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.createBlock
);

/**
 * @swagger
 * /api/blocks/{id}:
 *   get:
 *     summary: Récupérer un bloc par ID
 *     tags: [Content Blocks]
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
 *         description: Bloc trouvé
 */
contentBlockRouter.get("/:id", authenticate, controller.getBlockById);

/**
 * @swagger
 * /api/blocks/{id}:
 *   put:
 *     summary: Mettre à jour un bloc
 *     tags: [Content Blocks]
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
 *         description: Bloc mis à jour
 */
contentBlockRouter.put(
    "/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.updateBlock
);

/**
 * @swagger
 * /api/blocks/{id}/toggle-status:
 *   patch:
 *     summary: Activer/Désactiver un bloc
 *     tags: [Content Blocks]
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
 *         description: Statut modifié
 */
contentBlockRouter.patch(
    "/:id/toggle-status",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.toggleBlockStatus
);

/**
 * @swagger
 * /api/blocks/{id}/duplicate:
 *   post:
 *     summary: Dupliquer un bloc
 *     tags: [Content Blocks]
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
 *               - newIdentifier
 *             properties:
 *               newIdentifier:
 *                 type: string
 *     responses:
 *       201:
 *         description: Bloc dupliqué
 */
contentBlockRouter.post(
    "/:id/duplicate",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.duplicateBlock
);

/**
 * @swagger
 * /api/blocks/{id}:
 *   delete:
 *     summary: Supprimer un bloc
 *     tags: [Content Blocks]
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
 *         description: Bloc supprimé
 */
contentBlockRouter.delete(
    "/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    controller.deleteBlock
);

// ==================== SECTIONS ROUTES ====================

/**
 * @swagger
 * /api/blocks/sections:
 *   get:
 *     summary: Récupérer toutes les sections
 *     tags: [Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: siteId
 *         schema:
 *           type: string
 *       - in: query
 *         name: pageId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des sections
 */
contentBlockRouter.get("/sections", authenticate, controller.getAllSections);

/**
 * @swagger
 * /api/blocks/sections/visible/{siteId}:
 *   get:
 *     summary: Récupérer les sections visibles
 *     tags: [Sections]
 *     parameters:
 *       - in: path
 *         name: siteId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: pageId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sections visibles
 */
contentBlockRouter.get("/sections/visible/:siteId", controller.getVisibleSections);

/**
 * @swagger
 * /api/blocks/sections:
 *   post:
 *     summary: Créer une section
 *     tags: [Sections]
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
 *               - siteId
 *             properties:
 *               name:
 *                 type: string
 *                 example: Section Hero
 *               type:
 *                 type: string
 *                 enum: [HEADER, HERO, CONTENT, SIDEBAR, FOOTER, CUSTOM]
 *                 default: CONTENT
 *               order:
 *                 type: integer
 *                 default: 0
 *               layout:
 *                 type: object
 *               styles:
 *                 type: object
 *               isVisible:
 *                 type: boolean
 *                 default: true
 *               siteId:
 *                 type: string
 *               pageId:
 *                 type: string
 *               blockIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Section créée
 */
contentBlockRouter.post(
    "/sections",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.createSection
);

/**
 * @swagger
 * /api/blocks/sections/{id}:
 *   get:
 *     summary: Récupérer une section par ID
 *     tags: [Sections]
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
 *         description: Section trouvée
 */
contentBlockRouter.get("/sections/:id", authenticate, controller.getSectionById);

/**
 * @swagger
 * /api/blocks/sections/{id}:
 *   put:
 *     summary: Mettre à jour une section
 *     tags: [Sections]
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
 *         description: Section mise à jour
 */
contentBlockRouter.put(
    "/sections/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.updateSection
);

/**
 * @swagger
 * /api/blocks/sections/{id}/toggle-visibility:
 *   patch:
 *     summary: Afficher/Masquer une section
 *     tags: [Sections]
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
 *         description: Visibilité modifiée
 */
contentBlockRouter.patch(
    "/sections/:id/toggle-visibility",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.toggleSectionVisibility
);

/**
 * @swagger
 * /api/blocks/sections/reorder:
 *   patch:
 *     summary: Réorganiser les sections
 *     tags: [Sections]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sectionOrders
 *             properties:
 *               sectionOrders:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     order:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Sections réorganisées
 */
contentBlockRouter.patch(
    "/sections/reorder",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.reorderSections
);

/**
 * @swagger
 * /api/blocks/sections/{id}/blocks:
 *   post:
 *     summary: Ajouter des blocs à une section
 *     tags: [Sections]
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
 *               - blockIds
 *             properties:
 *               blockIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Blocs ajoutés
 */
contentBlockRouter.post(
    "/sections/:id/blocks",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.addBlocksToSection
);

/**
 * @swagger
 * /api/blocks/sections/{id}/blocks/{blockId}:
 *   delete:
 *     summary: Retirer un bloc d'une section
 *     tags: [Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: blockId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Bloc retiré
 */
contentBlockRouter.delete(
    "/sections/:id/blocks/:blockId",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.removeBlockFromSection
);

/**
 * @swagger
 * /api/blocks/sections/{id}/duplicate:
 *   post:
 *     summary: Dupliquer une section
 *     tags: [Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Section dupliquée
 */
contentBlockRouter.post(
    "/sections/:id/duplicate",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    controller.duplicateSection
);

/**
 * @swagger
 * /api/blocks/sections/{id}:
 *   delete:
 *     summary: Supprimer une section
 *     tags: [Sections]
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
 *         description: Section supprimée
 */
contentBlockRouter.delete(
    "/sections/:id",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    controller.deleteSection
);

export default contentBlockRouter;
