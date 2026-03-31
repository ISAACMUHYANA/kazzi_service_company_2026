import "reflect-metadata";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import path from "path";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import Router from "./routes/router";
import swaggerSpec from "./config/swagger";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { initializeDefaultUser } from "./config/initUser";

// Charger les variables d'environnement
dotenv.config();

const app = express();
app.use(morgan("dev"));
app.use(express.json());

// Simple but effective CORS configuration
app.use(cors());

// Servir les fichiers statiques (uploads)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes - Toutes les routes sont centralisées dans Router
app.use("/", Router);

// Use the PORT from .env file or default to 3004
const PORT = process.env.PORT || 3004;

// Démarrage du serveur avec connexion à la base de données
async function startServer() {
    try {
        // Connexion à la base de données
        await connectDatabase();
        
        // Initialiser les données par défaut (seed)
        await initializeDefaultUser();
        
        // Démarrage du serveur
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
            console.log(`📚 Swagger documentation available at http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

// Gestion de l'arrêt propre
process.on("SIGINT", async () => {
    console.log("\n🛑 Shutting down gracefully...");
    await disconnectDatabase();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    console.log("\n🛑 Shutting down gracefully...");
    await disconnectDatabase();
    process.exit(0);
});

startServer();