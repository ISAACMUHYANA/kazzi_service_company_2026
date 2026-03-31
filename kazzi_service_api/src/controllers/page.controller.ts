import { Request, Response } from "express";
import { PageService } from "../services/page.service";
import { Page, PageStatus } from "../models/Page.model";

export class PageController {
    private pageService: PageService;

    constructor() {
        this.pageService = new PageService();
    }

    /**
     * Récupérer toutes les pages
     */
    getAllPages = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.query;
            const pages = await this.pageService.getAllPages(siteId as string);
            
            res.json({
                message: "Pages récupérées avec succès",
                data: pages,
                total: pages.length
            });
        } catch (error) {
            console.error("Error fetching pages:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des pages",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer les pages publiées
     */
    getPublishedPages = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.query;
            const pages = await this.pageService.getPublishedPages(siteId as string);
            
            res.json({
                message: "Pages publiées récupérées avec succès",
                data: pages
            });
        } catch (error) {
            console.error("Error fetching published pages:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des pages publiées",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer une page par ID
     */
    getPageById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const page = await this.pageService.getPageById(id);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page récupérée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error fetching page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer une page par slug
     */
    getPageBySlug = async (req: Request, res: Response): Promise<void> => {
        try {
            const { slug } = req.params;
            const { siteId } = req.query;
            const page = await this.pageService.getPageBySlug(slug, siteId as string);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page récupérée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error fetching page by slug:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Récupérer la page d'accueil
     */
    getHomePage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.params;
            const page = await this.pageService.getHomePage(siteId);

            if (!page) {
                res.status(404).json({ error: "Page d'accueil non trouvée" });
                return;
            }

            res.json({
                message: "Page d'accueil récupérée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error fetching home page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la page d'accueil",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Créer une nouvelle page
     */
    createPage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { title, slug, excerpt, content, siteId, status, order, seo, template, isHomePage, parentId } = req.body;
            const user = (req as any).user;
            const file = (req as any).file;

            // Validation
            if (!title || !slug || !content || !siteId) {
                res.status(400).json({ error: "Le titre, slug, contenu et siteId sont requis" });
                return;
            }

            // Vérifier si le slug existe déjà pour ce site
            const slugExists = await this.pageService.isSlugExists(slug, siteId);
            if (slugExists) {
                res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                return;
            }

            // Gérer l'image uploadée
            let featuredImageUrl: string | undefined;
            if (file) {
                featuredImageUrl = `/uploads/images/${file.filename}`;
            }

            // Parser seo si c'est une string JSON
            let parsedSeo = seo;
            if (typeof seo === 'string') {
                try {
                    parsedSeo = JSON.parse(seo);
                } catch (e) {
                    parsedSeo = undefined;
                }
            }

            const pageData: Partial<Page> = {
                title,
                slug,
                excerpt,
                content,
                siteId,
                featuredImage: featuredImageUrl,
                status: status || PageStatus.DRAFT,
                order: order || 0,
                seo: parsedSeo,
                template,
                isHomePage: isHomePage || false,
                parentId,
                createdById: user?.id
            };

            const page = await this.pageService.createPage(pageData);

            res.status(201).json({
                message: "Page créée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error creating page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Mettre à jour une page
     */
    updatePage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { title, slug, excerpt, content, siteId, status, order, seo, template, isHomePage, parentId } = req.body;
            const file = (req as any).file;

            // Si le slug est modifié, vérifier qu'il n'existe pas déjà
            if (slug && siteId) {
                const slugExists = await this.pageService.isSlugExists(slug, siteId, id);
                if (slugExists) {
                    res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                    return;
                }
            }

            // Gérer l'image uploadée
            let featuredImageUrl: string | undefined;
            if (file) {
                featuredImageUrl = `/uploads/images/${file.filename}`;
            }

            // Parser seo si c'est une string JSON
            let parsedSeo = seo;
            if (typeof seo === 'string') {
                try {
                    parsedSeo = JSON.parse(seo);
                } catch (e) {
                    parsedSeo = undefined;
                }
            }

            const updateData: Partial<Page> = {
                title,
                slug,
                excerpt,
                content,
                ...(featuredImageUrl && { featuredImage: featuredImageUrl }),
                status,
                order,
                seo: parsedSeo,
                template,
                isHomePage,
                parentId
            };

            const page = await this.pageService.updatePage(id, updateData);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page mise à jour avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error updating page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Supprimer une page
     */
    deletePage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.pageService.deletePage(id);

            if (!deleted) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Publier une page
     */
    publishPage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const page = await this.pageService.publishPage(id);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page publiée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error publishing page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la publication de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Archiver une page
     */
    archivePage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const page = await this.pageService.archivePage(id);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page archivée avec succès",
                data: page
            });
        } catch (error) {
            console.error("Error archiving page:", error);
            res.status(500).json({ 
                error: "Erreur lors de l'archivage de la page",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    /**
     * Définir comme page d'accueil
     */
    setAsHomePage = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { siteId } = req.body;

            if (!siteId) {
                res.status(400).json({ error: "siteId est requis" });
                return;
            }

            const page = await this.pageService.setAsHomePage(id, siteId);

            if (!page) {
                res.status(404).json({ error: "Page non trouvée" });
                return;
            }

            res.json({
                message: "Page définie comme page d'accueil",
                data: page
            });
        } catch (error) {
            console.error("Error setting home page:", error);
            res.status(500).json({ 
                error: "Erreur lors de la définition de la page d'accueil",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
