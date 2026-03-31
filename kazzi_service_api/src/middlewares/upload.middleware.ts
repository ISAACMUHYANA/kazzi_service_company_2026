import multer from "multer";
import path from "path";
import fs from "fs";

// Créer les dossiers d'upload s'ils n'existent pas
const uploadDir = path.join(process.cwd(), "uploads");
const imagesDir = path.join(uploadDir, "images");
const documentsDir = path.join(uploadDir, "documents");
const sitesDir = path.join(uploadDir, "sites");

[uploadDir, imagesDir, documentsDir, sitesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configuration du stockage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Déterminer le dossier de destination selon le type de fichier
        let uploadPath = imagesDir;

        if (file.mimetype.startsWith("image/")) {
            uploadPath = imagesDir;
        } else if (file.mimetype === "application/pdf" || 
                   file.mimetype.includes("document") ||
                   file.mimetype.includes("word") ||
                   file.mimetype.includes("excel")) {
            uploadPath = documentsDir;
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Générer un nom de fichier unique
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        const sanitizedName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, "_");
        
        cb(null, `${sanitizedName}-${uniqueSuffix}${ext}`);
    }
});

// Filtre pour les types de fichiers autorisés
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedMimes = [
        // Images
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/svg+xml",
        // Documents
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`Type de fichier non autorisé: ${file.mimetype}`));
    }
};

// Configuration de multer
export const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB max
    }
});

// Middleware pour upload d'une seule image
export const uploadSingleImage = upload.single("file");

// Middleware pour upload de plusieurs images
export const uploadMultipleImages = upload.array("files", 10);

// Middleware pour upload de fichiers mixtes
export const uploadFields = upload.fields([
    { name: "image", maxCount: 1 },
    { name: "document", maxCount: 1 },
    { name: "gallery", maxCount: 10 }
]);
