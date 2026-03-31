import express from "express";
import { UploadController } from "../controllers/upload.controller";
import { uploadSingleImage, uploadMultipleImages } from "../middlewares/upload.middleware";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { UserRole } from "../models/User.model";

const uploadRouter = express.Router();
const uploadController = new UploadController();

/**
 * @swagger
 * /api/upload/single:
 *   post:
 *     summary: Upload d'un seul fichier
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Fichier à uploader (image ou document)
 *     responses:
 *       201:
 *         description: Fichier uploadé avec succès
 *       400:
 *         description: Aucun fichier fourni
 *       401:
 *         description: Non authentifié
 */
uploadRouter.post(
    "/single",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    uploadSingleImage,
    uploadController.uploadSingle
);

/**
 * @swagger
 * /api/upload/multiple:
 *   post:
 *     summary: Upload de plusieurs fichiers
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Fichiers à uploader (max 10)
 *     responses:
 *       201:
 *         description: Fichiers uploadés avec succès
 *       400:
 *         description: Aucun fichier fourni
 *       401:
 *         description: Non authentifié
 */
uploadRouter.post(
    "/multiple",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER),
    uploadMultipleImages,
    uploadController.uploadMultiple
);

/**
 * @swagger
 * /api/upload/files:
 *   get:
 *     summary: Lister tous les fichiers uploadés
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: folder
 *         schema:
 *           type: string
 *           enum: [images, documents, sites]
 *         description: Filtrer par dossier
 *     responses:
 *       200:
 *         description: Liste des fichiers
 *       401:
 *         description: Non authentifié
 */
uploadRouter.get(
    "/files",
    authenticate,
    uploadController.listFiles
);

/**
 * @swagger
 * /api/upload/{filename}:
 *   delete:
 *     summary: Supprimer un fichier
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Nom du fichier à supprimer
 *       - in: query
 *         name: folder
 *         schema:
 *           type: string
 *           enum: [images, documents, sites]
 *         description: Dossier du fichier
 *     responses:
 *       200:
 *         description: Fichier supprimé
 *       404:
 *         description: Fichier non trouvé
 *       401:
 *         description: Non authentifié
 */
uploadRouter.delete(
    "/:filename",
    authenticate,
    authorize(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    uploadController.deleteFile
);

export default uploadRouter;
