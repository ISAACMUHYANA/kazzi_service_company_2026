import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { UserRole } from "../models/User.model";

const authService = new AuthService();

/**
 * Middleware pour vérifier l'authentification JWT
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // Récupérer le token depuis le header Authorization
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ error: "Token d'authentification manquant" });
            return;
        }

        const token = authHeader.substring(7); // Enlever "Bearer "

        // Vérifier le token
        const decoded = authService.verifyToken(token);

        if (!decoded) {
            res.status(401).json({ error: "Token invalide ou expiré" });
            return;
        }

        // Ajouter les informations de l'utilisateur à la requête
        (req as any).user = decoded;

        next();
    } catch (error) {
        console.error("Authentication error:", error);
        res.status(401).json({ error: "Erreur d'authentification" });
    }
};

/**
 * Middleware pour vérifier les rôles
 */
export const authorize = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const user = (req as any).user;

        if (!user) {
            res.status(401).json({ error: "Non authentifié" });
            return;
        }

        if (!allowedRoles.includes(user.role)) {
            res.status(403).json({ 
                error: "Accès refusé. Vous n'avez pas les permissions nécessaires." 
            });
            return;
        }

        next();
    };
};
