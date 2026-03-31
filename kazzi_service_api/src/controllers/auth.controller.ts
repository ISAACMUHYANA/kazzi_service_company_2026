import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";

export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    /**
     * Login - Authentifier un utilisateur
     */
    login = async (req: Request, res: Response): Promise<void> => {
        try {
            const { email, password } = req.body;

            // Validation des champs
            if (!email || !password) {
                res.status(400).json({ 
                    error: "Email et mot de passe sont requis" 
                });
                return;
            }

            // Authentification
            const authResponse = await this.authService.login({ email, password });

            if (!authResponse) {
                res.status(401).json({ 
                    error: "Email ou mot de passe incorrect" 
                });
                return;
            }

            // Succès
            res.json({
                message: "Connexion réussie",
                data: authResponse
            });
        } catch (error) {
            console.error("Error during login:", error);
            res.status(500).json({ 
                error: "Erreur lors de la connexion",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer les informations de l'utilisateur connecté
     */
    getProfile = async (req: Request, res: Response): Promise<void> => {
        try {
            // L'utilisateur sera ajouté à req par le middleware d'authentification
            const user = (req as any).user;

            if (!user) {
                res.status(401).json({ error: "Non authentifié" });
                return;
            }

            res.json({
                data: user
            });
        } catch (error) {
            console.error("Error fetching profile:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du profil",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Logout (côté client, supprimer le token)
     */
    logout = async (req: Request, res: Response): Promise<void> => {
        res.json({
            message: "Déconnexion réussie. Supprimez le token côté client."
        });
    };
}
