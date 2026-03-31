import { AppDataSource } from "../config/database";
import { Page, PageStatus } from "../models/Page.model";

export class PageService {
    private pageRepository = AppDataSource.getRepository(Page);

    /**
     * Récupérer toutes les pages
     */
    async getAllPages(siteId?: string): Promise<Page[]> {
        const query = this.pageRepository.createQueryBuilder("page")
            .leftJoinAndSelect("page.site", "site")
            .leftJoinAndSelect("page.createdBy", "createdBy")
            .leftJoinAndSelect("page.parent", "parent")
            .orderBy("page.order", "ASC")
            .addOrderBy("page.createdAt", "DESC");

        if (siteId) {
            query.where("page.siteId = :siteId", { siteId });
        }

        return await query.getMany();
    }

    /**
     * Récupérer les pages publiées
     */
    async getPublishedPages(siteId?: string): Promise<Page[]> {
        const query = this.pageRepository.createQueryBuilder("page")
            .leftJoinAndSelect("page.site", "site")
            .where("page.status = :status", { status: PageStatus.PUBLISHED })
            .orderBy("page.order", "ASC");

        if (siteId) {
            query.andWhere("page.siteId = :siteId", { siteId });
        }

        return await query.getMany();
    }

    /**
     * Récupérer une page par ID
     */
    async getPageById(id: string): Promise<Page | null> {
        return await this.pageRepository.findOne({
            where: { id },
            relations: ["site", "createdBy", "parent"]
        });
    }

    /**
     * Récupérer une page par slug
     */
    async getPageBySlug(slug: string, siteId?: string): Promise<Page | null> {
        const query = this.pageRepository.createQueryBuilder("page")
            .leftJoinAndSelect("page.site", "site")
            .where("page.slug = :slug", { slug });

        if (siteId) {
            query.andWhere("page.siteId = :siteId", { siteId });
        }

        return await query.getOne();
    }

    /**
     * Récupérer la page d'accueil d'un site
     */
    async getHomePage(siteId: string): Promise<Page | null> {
        return await this.pageRepository.findOne({
            where: { 
                siteId,
                isHomePage: true,
                status: PageStatus.PUBLISHED
            },
            relations: ["site"]
        });
    }

    /**
     * Créer une nouvelle page
     */
    async createPage(data: Partial<Page>): Promise<Page> {
        const page = this.pageRepository.create(data);
        return await this.pageRepository.save(page);
    }

    /**
     * Mettre à jour une page
     */
    async updatePage(id: string, data: Partial<Page>): Promise<Page | null> {
        const page = await this.pageRepository.findOne({ where: { id } });
        
        if (!page) {
            return null;
        }

        Object.assign(page, data);
        return await this.pageRepository.save(page);
    }

    /**
     * Supprimer une page
     */
    async deletePage(id: string): Promise<boolean> {
        const result = await this.pageRepository.delete(id);
        return result.affected !== 0;
    }

    /**
     * Publier une page
     */
    async publishPage(id: string): Promise<Page | null> {
        const page = await this.pageRepository.findOne({ where: { id } });
        
        if (!page) {
            return null;
        }

        page.status = PageStatus.PUBLISHED;
        page.publishedAt = new Date();
        return await this.pageRepository.save(page);
    }

    /**
     * Archiver une page
     */
    async archivePage(id: string): Promise<Page | null> {
        const page = await this.pageRepository.findOne({ where: { id } });
        
        if (!page) {
            return null;
        }

        page.status = PageStatus.ARCHIVED;
        return await this.pageRepository.save(page);
    }

    /**
     * Vérifier si un slug existe déjà
     */
    async isSlugExists(slug: string, siteId: string, excludeId?: string): Promise<boolean> {
        const query = this.pageRepository.createQueryBuilder("page")
            .where("page.slug = :slug", { slug })
            .andWhere("page.siteId = :siteId", { siteId });

        if (excludeId) {
            query.andWhere("page.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }

    /**
     * Définir comme page d'accueil
     */
    async setAsHomePage(id: string, siteId: string): Promise<Page | null> {
        // Retirer le flag isHomePage des autres pages du site
        await this.pageRepository.update(
            { siteId, isHomePage: true },
            { isHomePage: false }
        );

        // Définir la nouvelle page d'accueil
        const page = await this.pageRepository.findOne({ where: { id } });
        
        if (!page) {
            return null;
        }

        page.isHomePage = true;
        return await this.pageRepository.save(page);
    }
}
