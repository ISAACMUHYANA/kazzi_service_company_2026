import express from "express";
import { CooperativeController } from "../controllers/cooperative.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";

const cooperativeRouter = express.Router();
const cooperativeController = new CooperativeController();

/**
 * @swagger
 * /api/cooperatives:
 *   get:
 *     summary: Récupérer toutes les coopératives
 *     tags: [Cooperatives]
 *     description: Retourne la liste de toutes les coopératives
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des coopératives
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   sector:
 *                     type: string
 *                   description:
 *                     type: string
 */
// Route publique - Lecture seule
cooperativeRouter.get("/", authenticate, cooperativeController.getAllCooperatives);

/**
 * @swagger
 * /api/cooperatives:
 *   post:
 *     summary: Créer une nouvelle coopérative
 *     tags: [Cooperatives]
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
 *               - sector
 *             properties:
 *               name:
 *                 type: string
 *                 example: Coopérative Agricole du Nord
 *               sector:
 *                 type: string
 *                 enum: [AGRICULTURE, COMMERCE, ARTISANAT, TRANSPORT, EDUCATION, SANTE, TECHNOLOGIE, AUTRE]
 *                 example: AGRICULTURE
 *               description:
 *                 type: string
 *                 example: Coopérative spécialisée dans la production agricole
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: Coopérative créée avec succès
 *       400:
 *         description: Données invalides
 */
// Création réservée aux ADMIN et SUPER_ADMIN
cooperativeRouter.post("/", authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN), cooperativeController.createCooperative);

/**
 * @swagger
 * /api/cooperatives/{id}:
 *   get:
 *     summary: Récupérer une coopérative par ID
 *     tags: [Cooperatives]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la coopérative
 *     responses:
 *       200:
 *         description: Détails de la coopérative
 *       404:
 *         description: Coopérative non trouvée
 */
// Route publique - Lecture seule
cooperativeRouter.get("/:id", authenticate, cooperativeController.getCooperativeById);

/**
 * @swagger
 * /api/cooperatives/{id}:
 *   put:
 *     summary: Mettre à jour une coopérative
 *     tags: [Cooperatives]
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
 *     responses:
 *       200:
 *         description: Coopérative mise à jour
 *       404:
 *         description: Coopérative non trouvée
 */
// Modification réservée aux ADMIN et SUPER_ADMIN
cooperativeRouter.put("/:id", authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN), cooperativeController.updateCooperative);

/**
 * @swagger
 * /api/cooperatives/{id}:
 *   delete:
 *     summary: Supprimer une coopérative
 *     tags: [Cooperatives]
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
 *         description: Coopérative supprimée
 *       404:
 *         description: Coopérative non trouvée
 */
// Suppression réservée au SUPER_ADMIN uniquement
cooperativeRouter.delete("/:id", authenticate, authorize(UserRole.SUPER_ADMIN), cooperativeController.deleteCooperative);

export default cooperativeRouter;
