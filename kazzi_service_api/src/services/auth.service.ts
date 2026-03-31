import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { AppDataSource } from "../config/database";
import { User } from "../models/User.model";

const JWT_SECRET: jwt.Secret = process.env.JWT_SECRET || "your-secret-key-change-this-in-production";
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || "24h";

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
    };
    token: string;
}

export class AuthService {
    private userRepository = AppDataSource.getRepository(User);

    /**
     * Authentifier un utilisateur avec email et mot de passe
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse | null> {
        const { email, password } = credentials;

        // Trouver l'utilisateur par email
        const user = await this.userRepository.findOne({
            where: { email }
        });

        if (!user) {
            return null;
        }

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return null;
        }

        // Générer le token JWT
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role
        };
        
        const token = jwt.sign(payload, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN as any
        });

        // Retourner les données de l'utilisateur et le token
        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            },
            token
        };
    }

    /**
     * Vérifier et décoder un token JWT
     */
    verifyToken(token: string): any {
        try {
            return jwt.verify(token, JWT_SECRET);
        } catch (error) {
            return null;
        }
    }

    /**
     * Hasher un mot de passe
     */
    async hashPassword(password: string): Promise<string> {
        const saltRounds = 10;
        return await bcrypt.hash(password, saltRounds);
    }

    /**
     * Comparer un mot de passe avec son hash
     */
    async comparePassword(password: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(password, hash);
    }
}
