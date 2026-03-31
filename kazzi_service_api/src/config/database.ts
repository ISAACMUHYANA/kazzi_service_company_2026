import { DataSource } from "typeorm";
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "kazzi_db",
    synchronize: true, // Auto-sync en dev uniquement
    logging: false,
     entities: [
        __dirname + "/../models/**/*.ts",
        __dirname + "/../models/**/*.js"
    ],
    migrations: ["src/migrations/**/*.ts"],
    subscribers: ["src/subscribers/**/*.ts"],
});

// Fonction pour initialiser la connexion
export async function connectDatabase() {
    try {
        await AppDataSource.initialize();
        console.log("✅ Database connected successfully");
        console.log(`📊 Connected to: ${process.env.DB_NAME}@${process.env.DB_HOST}:${process.env.DB_PORT}`);
    } catch (error) {
        console.error("❌ Database connection failed:", error);
        process.exit(1);
    }
}

// Fonction pour déconnecter proprement
export async function disconnectDatabase() {
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        console.log("Database disconnected");
    }
}
