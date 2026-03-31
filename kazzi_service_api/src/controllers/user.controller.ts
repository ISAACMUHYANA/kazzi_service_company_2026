import { Request, Response } from "express";
import { UserService } from "../services/user.service";

export class UserController {
    private userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    /**
     * Récupérer tous les utilisateurs
     */
    getAllUsers = async (req: Request, res: Response): Promise<void> => {
        try {
            const users = await this.userService.getAllUsers();
            res.status(200).json({
                status: 200,
                message: "Utilisateurs récupérés avec succès",
                data: users
            });
        } catch (error) {
            console.error("Error fetching users:", error);
            res.status(500).json({ 
                status: 500,
                message: "Erreur lors de la récupération des utilisateurs",
                data: null
            });
        }
    };

    /**
     * Récupérer un utilisateur par ID
     */
    getUserById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const user = await this.userService.getUserById(id);
            
            if (!user) {
                res.status(404).json({ 
                    status: 404,
                    message: "Utilisateur non trouvé",
                    data: null
                });
                return;
            }
            
            res.status(200).json({
                status: 200,
                message: "Utilisateur récupéré avec succès",
                data: user
            });
        } catch (error) {
            console.error("Error fetching user:", error);
            res.status(500).json({ 
                status: 500,
                message: "Erreur lors de la récupération de l'utilisateur",
                data: null
            });
        }
    };

    /**
     * Créer un nouvel utilisateur
     */
    createUser = async (req: Request, res: Response): Promise<void> => {
        try {
            const { email, name, password, role } = req.body;
            
            // Validation
            if (!email || !name || !password) {
                res.status(400).json({ 
                    status: 400,
                    message: "Email, nom et mot de passe sont requis",
                    data: null
                });
                return;
            }

            // Vérifier si l'email existe déjà
            const existingUser = await this.userService.getUserByEmail(email);
            if (existingUser) {
                res.status(409).json({ 
                    status: 409,
                    message: "Un utilisateur avec cet email existe déjà",
                    data: null
                });
                return;
            }
            
            const user = await this.userService.createUser({
                email,
                name,
                password, // TODO: Hash password before saving
                role,
            });
            
            res.status(201).json({
                status: 201,
                message: "Utilisateur créé avec succès",
                data: user
            });
        } catch (error) {
            console.error("Error creating user:", error);
            res.status(500).json({ 
                status: 500,
                message: "Erreur lors de la création de l'utilisateur",
                data: null
            });
        }
    };

    /**
     * Mettre à jour un utilisateur
     */
    updateUser = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const data = req.body;
            
            const user = await this.userService.updateUser(id, data);
            
            if (!user) {
                res.status(404).json({ 
                    status: 404,
                    message: "Utilisateur non trouvé",
                    data: null
                });
                return;
            }
            
            res.status(200).json({
                status: 200,
                message: "Utilisateur mis à jour avec succès",
                data: user
            });
        } catch (error) {
            console.error("Error updating user:", error);
            res.status(500).json({ 
                status: 500,
                message: "Erreur lors de la mise à jour de l'utilisateur",
                data: null
            });
        }
    };

    /**
     * Supprimer un utilisateur
     */
    deleteUser = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.userService.deleteUser(id);
            
            if (!deleted) {
                res.status(404).json({ 
                    status: 404,
                    message: "Utilisateur non trouvé",
                    data: null
                });
                return;
            }
            
            res.status(200).json({
                status: 200,
                message: "Utilisateur supprimé avec succès",
                data: null
            });
        } catch (error) {
            console.error("Error deleting user:", error);
            res.status(500).json({ 
                status: 500,
                message: "Erreur lors de la suppression de l'utilisateur",
                data: null
            });
        }
    };
}