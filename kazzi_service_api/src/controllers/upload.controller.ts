import { Request, Response } from "express";
import path from "path";
import fs from "fs";

export class UploadController {
    /**
     * Upload d'un seul fichier
     */
    uploadSingle = async (req: Request, res: Response): Promise<void> => {
        try {
            if (!req.file) {
                res.status(400).json({ error: "Aucun fichier fourni" });
                return;
            }

            const fileUrl = `/uploads/${path.basename(path.dirname(req.file.path))}/${req.file.filename}`;

            res.status(201).json({
                message: "Fichier uploadé avec succès",
                data: {
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    mimetype: req.file.mimetype,
                    size: req.file.size,
                    url: fileUrl,
                    path: req.file.path
                }
            });
        } catch (error) {
            console.error("Error uploading file:", error);
            res.status(500).json({ 
                error: "Erreur lors de l'upload du fichier",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Upload de plusieurs fichiers
     */
    uploadMultiple = async (req: Request, res: Response): Promise<void> => {
        try {
            if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
                res.status(400).json({ error: "Aucun fichier fourni" });
                return;
            }

            const filesData = req.files.map(file => ({
                filename: file.filename,
                originalName: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
                url: `/uploads/${path.basename(path.dirname(file.path))}/${file.filename}`,
                path: file.path
            }));

            res.status(201).json({
                message: `${req.files.length} fichier(s) uploadé(s) avec succès`,
                data: filesData
            });
        } catch (error) {
            console.error("Error uploading files:", error);
            res.status(500).json({ 
                error: "Erreur lors de l'upload des fichiers",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Supprimer un fichier
     */
    deleteFile = async (req: Request, res: Response): Promise<void> => {
        try {
            const { filename } = req.params;
            const { folder } = req.query;

            if (!filename) {
                res.status(400).json({ error: "Nom de fichier requis" });
                return;
            }

            const uploadDir = path.join(process.cwd(), "uploads");
            let filePath: string;

            if (folder) {
                filePath = path.join(uploadDir, folder as string, filename);
            } else {
                // Chercher dans tous les sous-dossiers
                const folders = ["images", "documents", "sites"];
                let found = false;

                for (const f of folders) {
                    const testPath = path.join(uploadDir, f, filename);
                    if (fs.existsSync(testPath)) {
                        filePath = testPath;
                        found = true;
                        break;
                    }
                }

                if (!found) {
                    res.status(404).json({ error: "Fichier non trouvé" });
                    return;
                }
            }

            // Vérifier que le fichier existe
            if (!fs.existsSync(filePath!)) {
                res.status(404).json({ error: "Fichier non trouvé" });
                return;
            }

            // Supprimer le fichier
            fs.unlinkSync(filePath!);

            res.json({
                message: "Fichier supprimé avec succès"
            });
        } catch (error) {
            console.error("Error deleting file:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression du fichier",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Lister les fichiers uploadés
     */
    listFiles = async (req: Request, res: Response): Promise<void> => {
        try {
            const { folder } = req.query;
            const uploadDir = path.join(process.cwd(), "uploads");

            let folders: string[];
            if (folder) {
                folders = [folder as string];
            } else {
                folders = ["images", "documents", "sites"];
            }

            const allFiles: any[] = [];

            for (const f of folders) {
                const folderPath = path.join(uploadDir, f);
                
                if (!fs.existsSync(folderPath)) {
                    continue;
                }

                const files = fs.readdirSync(folderPath);
                
                files.forEach(file => {
                    const filePath = path.join(folderPath, file);
                    const stats = fs.statSync(filePath);

                    allFiles.push({
                        filename: file,
                        folder: f,
                        size: stats.size,
                        url: `/uploads/${f}/${file}`,
                        createdAt: stats.birthtime,
                        modifiedAt: stats.mtime
                    });
                });
            }

            res.json({
                message: "Fichiers récupérés avec succès",
                data: allFiles,
                total: allFiles.length
            });
        } catch (error) {
            console.error("Error listing files:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des fichiers",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
