import bcrypt from "bcrypt";
import { AppDataSource } from "./database";
import { User, UserRole } from "../models/User.model";

/**
 * Initialise la base de données avec un super admin par défaut
 * si aucun utilisateur n'existe
 */
export async function initializeDefaultUser() {
    try {
        const userRepository = AppDataSource.getRepository(User);
        
        // Vérifier si des utilisateurs existent déjà
        const userCount = await userRepository.count();
        
        if (userCount === 0) {
            console.log("📦 Aucun utilisateur trouvé. Création du super admin...");
            
            // Hasher le mot de passe
            const hashedPassword = await bcrypt.hash("admin", 10);
            
            // Créer le super admin par défaut
            const superAdmin = userRepository.create({
                email: "admin@gmail.com",
                name: "Super Admin",
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN
            });
            
            await userRepository.save(superAdmin);
            
            console.log("✅ Super admin créé avec succès!");
            console.log("   Email: admin@gmail.com");
            console.log("   Password: admin");
            console.log("   ⚠️  IMPORTANT: Changez ce mot de passe dès que possible!");
        } else {
            console.log(`ℹ️  ${userCount} utilisateur(s) déjà existant(s). Initialisation ignorée.`);
        }
    } catch (error) {
        console.error("❌ Erreur lors de l'initialisation de l'utilisateur par défaut:", error);
        throw error;
    }
}
