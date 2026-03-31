import bcrypt from "bcrypt";
import { AppDataSource } from "../config/database";
import { User } from "../models/User.model";

export class UserService {
    private userRepository = AppDataSource.getRepository(User);

    /**
     * Récupérer tous les utilisateurs
     */
    async getAllUsers(): Promise<User[]> {
        return await this.userRepository.find({
            relations: {
                cooperatives: {
                    cooperative: true,
                },
            },
        });
    }

    /**
     * Récupérer un utilisateur par ID
     */
    async getUserById(id: string): Promise<User | null> {
        return await this.userRepository.findOne({
            where: { id },
            relations: {
                cooperatives: {
                    cooperative: true,
                },
            },
        });
    }

    /**
     * Récupérer un utilisateur par email
     */
    async getUserByEmail(email: string): Promise<User | null> {
        return await this.userRepository.findOne({
            where: { email },
        });
    }

    /**
     * Créer un nouvel utilisateur
     */
    async createUser(data: Partial<User>): Promise<User> {
        // Hasher le mot de passe si fourni
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        
        const user = this.userRepository.create(data);
        return await this.userRepository.save(user);
    }

    /**
     * Mettre à jour un utilisateur
     */
    async updateUser(id: string, data: Partial<User>): Promise<User | null> {
        const user = await this.userRepository.findOne({ where: { id } });
        
        if (!user) {
            return null;
        }

        // Hasher le mot de passe si modifié
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }

        Object.assign(user, data);
        return await this.userRepository.save(user);
    }

    /**
     * Supprimer un utilisateur
     */
    async deleteUser(id: string): Promise<boolean> {
        const result = await this.userRepository.delete(id);
        return result.affected !== 0;
    }
}
