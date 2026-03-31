import { Request, Response } from "express";
import { CooperativeService } from "../services/cooperative.service";

export class CooperativeController {
    private cooperativeService: CooperativeService;

    constructor() {
        this.cooperativeService = new CooperativeService();
    }

    /**
     * Récupérer toutes les coopératives
     */
    getAllCooperatives = async (req: Request, res: Response): Promise<void> => {
        try {
            const cooperatives = await this.cooperativeService.getAllCooperatives();
            res.json(cooperatives);
        } catch (error) {
            console.error("Error fetching cooperatives:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des coopératives",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer une coopérative par ID
     */
    getCooperativeById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const cooperative = await this.cooperativeService.getCooperativeById(id);
            
            if (!cooperative) {
                res.status(404).json({ error: "Coopérative non trouvée" });
                return;
            }
            
            res.json(cooperative);
        } catch (error) {
            console.error("Error fetching cooperative:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la coopérative",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Créer une nouvelle coopérative
     */
    createCooperative = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, sector, description, address, phone, email } = req.body;
            
            // Validation
            if (!name || !sector) {
                res.status(400).json({ error: "Le nom et le secteur sont requis" });
                return;
            }
            
            const cooperative = await this.cooperativeService.createCooperative({
                name,
                sector,
                description,
                address,
                phone,
                email,
            });
            
            res.status(201).json(cooperative);
        } catch (error) {
            console.error("Error creating cooperative:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création de la coopérative",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Mettre à jour une coopérative
     */
    updateCooperative = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const data = req.body;
            
            const cooperative = await this.cooperativeService.updateCooperative(id, data);
            
            if (!cooperative) {
                res.status(404).json({ error: "Coopérative non trouvée" });
                return;
            }
            
            res.json(cooperative);
        } catch (error) {
            console.error("Error updating cooperative:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour de la coopérative",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Supprimer une coopérative
     */
    deleteCooperative = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.cooperativeService.deleteCooperative(id);
            
            if (!deleted) {
                res.status(404).json({ error: "Coopérative non trouvée" });
                return;
            }
            
            res.status(204).send();
        } catch (error) {
            console.error("Error deleting cooperative:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression de la coopérative",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
