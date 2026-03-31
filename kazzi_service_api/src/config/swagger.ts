import swaggerJsdoc from "swagger-jsdoc";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Use the PORT from .env file or default to 3004
const PORT = process.env.PORT || 3004;

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "KAZZI Service API",
            version: "1.0.0",
            description: "KAZZI sera une société dédiée à la promotion de la coopération dans divers secteurs clés, chacun ayant sa propre coopérative.",
            contact: {
                name: "ISAACMUHYANA",
                url: "https://github.com/ISAACMUHYANA/kazzi_service_api",
            },
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: "Development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Entrez votre token JWT (sans le préfixe 'Bearer')",
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
        tags: [
            {
                name: "Health",
                description: "Health check endpoints",
            },
            {
                name: "Authentication",
                description: "Authentification et gestion des tokens",
            },
            {
                name: "Upload",
                description: "Gestion des fichiers (images, documents)",
            },
            {
                name: "Sites",
                description: "Gestion des sites web (multi-site CMS)",
            },
            {
                name: "Pages",
                description: "Gestion des pages statiques par site",
            },
            {
                name: "Blog",
                description: "Gestion du blog (articles, catégories, tags)",
            },
            {
                name: "Content Blocks",
                description: "Gestion des blocs de contenu réutilisables",
            },
            {
                name: "Sections",
                description: "Gestion des sections et layouts de page",
            },
            {
                name: "Cooperatives",
                description: "Gestion des coopératives",
            },
            {
                name: "Users",
                description: "Gestion des utilisateurs",
            },
        ],
    },
    apis: ["./src/routes/*.ts"], // Chemin vers vos fichiers de routes
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;