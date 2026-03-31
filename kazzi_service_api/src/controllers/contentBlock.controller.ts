import { Request, Response } from "express";
import { ContentBlockService } from "../services/contentBlock.service";
import { SectionService } from "../services/section.service";
import { ContentBlock, BlockType, BlockStatus } from "../models/ContentBlock.model";
import { Section, SectionType } from "../models/Section.model";

export class ContentBlockController {
    private blockService: ContentBlockService;
    private sectionService: SectionService;

    constructor() {
        this.blockService = new ContentBlockService();
        this.sectionService = new SectionService();
    }

    // ==================== CONTENT BLOCKS ====================

    getAllBlocks = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId, type, category } = req.query;
            const blocks = await this.blockService.getAllBlocks(
                siteId as string,
                type as BlockType,
                category as string
            );
            
            res.json({
                message: "Blocs récupérés avec succès",
                data: blocks,
                total: blocks.length
            });
        } catch (error) {
            console.error("Error fetching blocks:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des blocs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getActiveBlocks = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.params;
            const blocks = await this.blockService.getActiveBlocks(siteId);
            
            res.json({
                message: "Blocs actifs récupérés avec succès",
                data: blocks
            });
        } catch (error) {
            console.error("Error fetching active blocks:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des blocs actifs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getGlobalBlocks = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.params;
            const blocks = await this.blockService.getGlobalBlocks(siteId);
            
            res.json({
                message: "Blocs globaux récupérés avec succès",
                data: blocks
            });
        } catch (error) {
            console.error("Error fetching global blocks:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des blocs globaux",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlockById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const block = await this.blockService.getBlockById(id);

            if (!block) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.json({
                message: "Bloc récupéré avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error fetching block:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlockByIdentifier = async (req: Request, res: Response): Promise<void> => {
        try {
            const { identifier } = req.params;
            const { siteId } = req.query;

            if (!siteId) {
                res.status(400).json({ error: "siteId est requis" });
                return;
            }

            const block = await this.blockService.getBlockByIdentifier(identifier, siteId as string);

            if (!block) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.json({
                message: "Bloc récupéré avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error fetching block by identifier:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlocksByTag = async (req: Request, res: Response): Promise<void> => {
        try {
            const { tag } = req.params;
            const { siteId } = req.query;

            if (!siteId) {
                res.status(400).json({ error: "siteId est requis" });
                return;
            }

            const blocks = await this.blockService.getBlocksByTag(tag, siteId as string);

            res.json({
                message: "Blocs récupérés avec succès",
                data: blocks
            });
        } catch (error) {
            console.error("Error fetching blocks by tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des blocs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlocksByCategory = async (req: Request, res: Response): Promise<void> => {
        try {
            const { category } = req.params;
            const { siteId } = req.query;

            if (!siteId) {
                res.status(400).json({ error: "siteId est requis" });
                return;
            }

            const blocks = await this.blockService.getBlocksByCategory(category, siteId as string);

            res.json({
                message: "Blocs récupérés avec succès",
                data: blocks
            });
        } catch (error) {
            console.error("Error fetching blocks by category:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des blocs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    createBlock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, identifier, type, description, content, status, isGlobal, tags, category, styles, siteId } = req.body;
            const user = (req as any).user;

            if (!name || !identifier || !type || !siteId) {
                res.status(400).json({ error: "Le nom, identifier, type et siteId sont requis" });
                return;
            }

            const identifierExists = await this.blockService.isIdentifierExists(identifier, siteId);
            if (identifierExists) {
                res.status(409).json({ error: "Cet identifiant est déjà utilisé pour ce site" });
                return;
            }

            // Parser content si c'est une string JSON
            let parsedContent = content;
            if (typeof content === 'string') {
                try {
                    parsedContent = JSON.parse(content);
                } catch (e) {
                    parsedContent = { text: content };
                }
            }

            // Parser styles si c'est une string JSON
            let parsedStyles = styles;
            if (typeof styles === 'string') {
                try {
                    parsedStyles = JSON.parse(styles);
                } catch (e) {
                    parsedStyles = undefined;
                }
            }

            // Parser tags si c'est une string JSON
            let parsedTags = tags;
            if (typeof tags === 'string') {
                try {
                    parsedTags = JSON.parse(tags);
                } catch (e) {
                    parsedTags = tags.split(',').map((t: string) => t.trim());
                }
            }

            const blockData: Partial<ContentBlock> = {
                name,
                identifier,
                type,
                description,
                content: parsedContent,
                status: status || BlockStatus.ACTIVE,
                isGlobal: isGlobal || false,
                tags: parsedTags,
                category,
                styles: parsedStyles,
                siteId,
                createdById: user?.id
            };

            const block = await this.blockService.createBlock(blockData);

            res.status(201).json({
                message: "Bloc créé avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error creating block:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    updateBlock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { name, identifier, type, description, content, status, isGlobal, tags, category, styles, siteId } = req.body;

            if (identifier && siteId) {
                const identifierExists = await this.blockService.isIdentifierExists(identifier, siteId, id);
                if (identifierExists) {
                    res.status(409).json({ error: "Cet identifiant est déjà utilisé pour ce site" });
                    return;
                }
            }

            let parsedContent = content;
            if (typeof content === 'string') {
                try {
                    parsedContent = JSON.parse(content);
                } catch (e) {
                    parsedContent = { text: content };
                }
            }

            let parsedStyles = styles;
            if (typeof styles === 'string') {
                try {
                    parsedStyles = JSON.parse(styles);
                } catch (e) {
                    parsedStyles = undefined;
                }
            }

            let parsedTags = tags;
            if (typeof tags === 'string') {
                try {
                    parsedTags = JSON.parse(tags);
                } catch (e) {
                    parsedTags = tags.split(',').map((t: string) => t.trim());
                }
            }

            const updateData: Partial<ContentBlock> = {
                name,
                identifier,
                type,
                description,
                content: parsedContent,
                status,
                isGlobal,
                tags: parsedTags,
                category,
                styles: parsedStyles
            };

            const block = await this.blockService.updateBlock(id, updateData);

            if (!block) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.json({
                message: "Bloc mis à jour avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error updating block:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    deleteBlock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.blockService.deleteBlock(id);

            if (!deleted) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting block:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    toggleBlockStatus = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const block = await this.blockService.toggleBlockStatus(id);

            if (!block) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.json({
                message: "Statut du bloc modifié avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error toggling block status:", error);
            res.status(500).json({ 
                error: "Erreur lors de la modification du statut",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    duplicateBlock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { newIdentifier } = req.body;

            if (!newIdentifier) {
                res.status(400).json({ error: "newIdentifier est requis" });
                return;
            }

            const block = await this.blockService.duplicateBlock(id, newIdentifier);

            if (!block) {
                res.status(404).json({ error: "Bloc non trouvé" });
                return;
            }

            res.status(201).json({
                message: "Bloc dupliqué avec succès",
                data: block
            });
        } catch (error) {
            console.error("Error duplicating block:", error);
            res.status(500).json({ 
                error: "Erreur lors de la duplication du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    // ==================== SECTIONS ====================

    getAllSections = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId, pageId } = req.query;
            const sections = await this.sectionService.getAllSections(
                siteId as string,
                pageId as string
            );
            
            res.json({
                message: "Sections récupérées avec succès",
                data: sections,
                total: sections.length
            });
        } catch (error) {
            console.error("Error fetching sections:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des sections",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getVisibleSections = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.params;
            const { pageId } = req.query;
            const sections = await this.sectionService.getVisibleSections(siteId, pageId as string);
            
            res.json({
                message: "Sections visibles récupérées avec succès",
                data: sections
            });
        } catch (error) {
            console.error("Error fetching visible sections:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des sections visibles",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getSectionById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const section = await this.sectionService.getSectionById(id);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.json({
                message: "Section récupérée avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error fetching section:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la section",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    createSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, type, order, layout, styles, isVisible, siteId, pageId, blockIds } = req.body;

            if (!name || !siteId) {
                res.status(400).json({ error: "Le nom et siteId sont requis" });
                return;
            }

            let parsedLayout = layout;
            if (typeof layout === 'string') {
                try {
                    parsedLayout = JSON.parse(layout);
                } catch (e) {
                    parsedLayout = undefined;
                }
            }

            let parsedStyles = styles;
            if (typeof styles === 'string') {
                try {
                    parsedStyles = JSON.parse(styles);
                } catch (e) {
                    parsedStyles = undefined;
                }
            }

            const sectionData: Partial<Section> = {
                name,
                type: type || SectionType.CONTENT,
                order: order || 0,
                layout: parsedLayout,
                styles: parsedStyles,
                isVisible: isVisible !== undefined ? isVisible : true,
                siteId,
                pageId
            };

            const section = await this.sectionService.createSection(sectionData);

            // Ajouter des blocs si fournis
            if (blockIds && Array.isArray(blockIds) && blockIds.length > 0) {
                await this.sectionService.addBlocksToSection(section.id, blockIds);
            }

            const updatedSection = await this.sectionService.getSectionById(section.id);

            res.status(201).json({
                message: "Section créée avec succès",
                data: updatedSection
            });
        } catch (error) {
            console.error("Error creating section:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création de la section",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    updateSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { name, type, order, layout, styles, isVisible, pageId } = req.body;

            let parsedLayout = layout;
            if (typeof layout === 'string') {
                try {
                    parsedLayout = JSON.parse(layout);
                } catch (e) {
                    parsedLayout = undefined;
                }
            }

            let parsedStyles = styles;
            if (typeof styles === 'string') {
                try {
                    parsedStyles = JSON.parse(styles);
                } catch (e) {
                    parsedStyles = undefined;
                }
            }

            const updateData: Partial<Section> = {
                name,
                type,
                order,
                layout: parsedLayout,
                styles: parsedStyles,
                isVisible,
                pageId
            };

            const section = await this.sectionService.updateSection(id, updateData);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.json({
                message: "Section mise à jour avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error updating section:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour de la section",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    deleteSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.sectionService.deleteSection(id);

            if (!deleted) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting section:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression de la section",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    toggleSectionVisibility = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const section = await this.sectionService.toggleVisibility(id);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.json({
                message: "Visibilité de la section modifiée avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error toggling section visibility:", error);
            res.status(500).json({ 
                error: "Erreur lors de la modification de la visibilité",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    reorderSections = async (req: Request, res: Response): Promise<void> => {
        try {
            const { sectionOrders } = req.body;

            if (!sectionOrders || !Array.isArray(sectionOrders)) {
                res.status(400).json({ error: "sectionOrders est requis et doit être un tableau" });
                return;
            }

            const success = await this.sectionService.reorderSections(sectionOrders);

            if (!success) {
                res.status(500).json({ error: "Erreur lors de la réorganisation" });
                return;
            }

            res.json({
                message: "Sections réorganisées avec succès"
            });
        } catch (error) {
            console.error("Error reordering sections:", error);
            res.status(500).json({ 
                error: "Erreur lors de la réorganisation des sections",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    addBlocksToSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { blockIds } = req.body;

            if (!blockIds || !Array.isArray(blockIds)) {
                res.status(400).json({ error: "blockIds est requis et doit être un tableau" });
                return;
            }

            const section = await this.sectionService.addBlocksToSection(id, blockIds);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.json({
                message: "Blocs ajoutés à la section avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error adding blocks to section:", error);
            res.status(500).json({ 
                error: "Erreur lors de l'ajout des blocs",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    removeBlockFromSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id, blockId } = req.params;

            const section = await this.sectionService.removeBlockFromSection(id, blockId);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.json({
                message: "Bloc retiré de la section avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error removing block from section:", error);
            res.status(500).json({ 
                error: "Erreur lors du retrait du bloc",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    duplicateSection = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;

            const section = await this.sectionService.duplicateSection(id);

            if (!section) {
                res.status(404).json({ error: "Section non trouvée" });
                return;
            }

            res.status(201).json({
                message: "Section dupliquée avec succès",
                data: section
            });
        } catch (error) {
            console.error("Error duplicating section:", error);
            res.status(500).json({ 
                error: "Erreur lors de la duplication de la section",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
