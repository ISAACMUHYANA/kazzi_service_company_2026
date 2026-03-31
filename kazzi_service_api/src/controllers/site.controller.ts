import { Request, Response } from "express";
import { SiteService } from "../services/site.service";
import { Site, SiteStatus } from "../models/Site.model";

export class SiteController {
    private siteService: SiteService;

    constructor() {
        this.siteService = new SiteService();
    }

    /**
     * Récupérer tous les sites
     */
    getAllSites = async (req: Request, res: Response): Promise<void> => {
        try {
            const sites = await this.siteService.getAllSites();
            res.json({
                message: "Sites récupérés avec succès",
                data: sites
            });
        } catch (error) {
            console.error("Error fetching sites:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des sites",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer un site par ID
     */
    getSiteById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const site = await this.siteService.getSiteById(id);

            if (!site) {
                res.status(404).json({ error: "Site non trouvé" });
                return;
            }

            res.json({
                message: "Site récupéré avec succès",
                data: site
            });
        } catch (error) {
            console.error("Error fetching site:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du site",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer un site par domaine
     */
    getSiteByDomain = async (req: Request, res: Response): Promise<void> => {
        try {
            const { domain } = req.params;
            const site = await this.siteService.getSiteByDomain(domain);

            if (!site) {
                res.status(404).json({ error: "Site non trouvé" });
                return;
            }

            res.json({
                message: "Site récupéré avec succès",
                data: site
            });
        } catch (error) {
            console.error("Error fetching site by domain:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du site",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer les sites actifs
     */
    getActiveSites = async (req: Request, res: Response): Promise<void> => {
        try {
            const sites = await this.siteService.getActiveSites();
            res.json({
                message: "Sites actifs récupérés avec succès",
                data: sites
            });
        } catch (error) {
            console.error("Error fetching active sites:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des sites actifs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Créer un nouveau site
     */
    createSite = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, domain, description, settings, status } = req.body;
            const user = (req as any).user;
            const files = (req as any).files;

            // Validation
            if (!name || !domain) {
                res.status(400).json({ error: "Le nom et le domaine sont requis" });
                return;
            }

            // Vérifier si le domaine existe déjà
            const domainExists = await this.siteService.isDomainExists(domain);
            if (domainExists) {
                res.status(409).json({ error: "Ce domaine est déjà utilisé" });
                return;
            }

            // Gérer les fichiers uploadés
            let logoUrl: string | undefined;
            let faviconUrl: string | undefined;

            if (files) {
                if (files.logo && files.logo[0]) {
                    logoUrl = `/uploads/images/${files.logo[0].filename}`;
                }
                if (files.favicon && files.favicon[0]) {
                    faviconUrl = `/uploads/images/${files.favicon[0].filename}`;
                }
            }

            // Parser settings si c'est une string JSON
            let parsedSettings = settings;
            if (typeof settings === 'string') {
                try {
                    parsedSettings = JSON.parse(settings);
                } catch (e) {
                    parsedSettings = undefined;
                }
            }

            const siteData: Partial<Site> = {
                name,
                domain,
                description,
                logo: logoUrl,
                favicon: faviconUrl,
                settings: parsedSettings,
                status: status || SiteStatus.ACTIVE,
                createdById: user?.id
            };

            const site = await this.siteService.createSite(siteData);

            res.status(201).json({
                message: "Site créé avec succès",
                data: site
            });
        } catch (error) {
            console.error("Error creating site:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création du site",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Mettre à jour un site
     */
    updateSite = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { name, domain, description, settings, status } = req.body;
            const files = (req as any).files;

            // Si le domaine est modifié, vérifier qu'il n'existe pas déjà
            if (domain) {
                const domainExists = await this.siteService.isDomainExists(domain, id);
                if (domainExists) {
                    res.status(409).json({ error: "Ce domaine est déjà utilisé" });
                    return;
                }
            }

            // Gérer les fichiers uploadés
            let logoUrl: string | undefined;
            let faviconUrl: string | undefined;

            if (files) {
                if (files.logo && files.logo[0]) {
                    logoUrl = `/uploads/images/${files.logo[0].filename}`;
                }
                if (files.favicon && files.favicon[0]) {
                    faviconUrl = `/uploads/images/${files.favicon[0].filename}`;
                }
            }

            // Parser settings si c'est une string JSON
            let parsedSettings = settings;
            if (typeof settings === 'string') {
                try {
                    parsedSettings = JSON.parse(settings);
                } catch (e) {
                    parsedSettings = undefined;
                }
            }

            const updateData: Partial<Site> = {
                name,
                domain,
                description,
                ...(logoUrl && { logo: logoUrl }),
                ...(faviconUrl && { favicon: faviconUrl }),
                settings: parsedSettings,
                status
            };

            const site = await this.siteService.updateSite(id, updateData);

            if (!site) {
                res.status(404).json({ error: "Site non trouvé" });
                return;
            }

            res.json({
                message: "Site mis à jour avec succès",
                data: site
            });
        } catch (error) {
            console.error("Error updating site:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour du site",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Supprimer un site
     */
    deleteSite = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.siteService.deleteSite(id);

            if (!deleted) {
                res.status(404).json({ error: "Site non trouvé" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting site:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression du site",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Changer le statut d'un site
     */
    changeSiteStatus = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            if (!Object.values(SiteStatus).includes(status)) {
                res.status(400).json({ 
                    error: "Statut invalide",
                    validStatuses: Object.values(SiteStatus)
                });
                return;
            }

            const site = await this.siteService.changeSiteStatus(id, status);

            if (!site) {
                res.status(404).json({ error: "Site non trouvé" });
                return;
            }

            res.json({
                message: "Statut du site modifié avec succès",
                data: site
            });
        } catch (error) {
            console.error("Error changing site status:", error);
            res.status(500).json({ 
                error: "Erreur lors du changement de statut",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
