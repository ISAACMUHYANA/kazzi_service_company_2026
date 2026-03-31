import { AppDataSource } from "../config/database";
import { Site, SiteStatus } from "../models/Site.model";

export class SiteService {
    private siteRepository = AppDataSource.getRepository(Site);

    /**
     * Récupérer tous les sites
     */
    async getAllSites(): Promise<Site[]> {
        return await this.siteRepository.find({
            relations: ["createdBy"],
            order: { createdAt: "DESC" }
        });
    }

    /**
     * Récupérer un site par ID
     */
    async getSiteById(id: string): Promise<Site | null> {
        return await this.siteRepository.findOne({
            where: { id },
            relations: ["createdBy"]
        });
    }

    /**
     * Récupérer un site par domaine
     */
    async getSiteByDomain(domain: string): Promise<Site | null> {
        return await this.siteRepository.findOne({
            where: { domain },
            relations: ["createdBy"]
        });
    }

    /**
     * Récupérer les sites actifs
     */
    async getActiveSites(): Promise<Site[]> {
        return await this.siteRepository.find({
            where: { status: SiteStatus.ACTIVE },
            relations: ["createdBy"],
            order: { createdAt: "DESC" }
        });
    }

    /**
     * Créer un nouveau site
     */
    async createSite(data: Partial<Site>): Promise<Site> {
        const site = this.siteRepository.create(data);
        return await this.siteRepository.save(site);
    }

    /**
     * Mettre à jour un site
     */
    async updateSite(id: string, data: Partial<Site>): Promise<Site | null> {
        const site = await this.siteRepository.findOne({ where: { id } });
        
        if (!site) {
            return null;
        }

        Object.assign(site, data);
        return await this.siteRepository.save(site);
    }

    /**
     * Supprimer un site
     */
    async deleteSite(id: string): Promise<boolean> {
        const result = await this.siteRepository.delete(id);
        return result.affected !== 0;
    }

    /**
     * Changer le statut d'un site
     */
    async changeSiteStatus(id: string, status: SiteStatus): Promise<Site | null> {
        const site = await this.siteRepository.findOne({ where: { id } });
        
        if (!site) {
            return null;
        }

        site.status = status;
        return await this.siteRepository.save(site);
    }

    /**
     * Vérifier si un domaine existe déjà
     */
    async isDomainExists(domain: string, excludeId?: string): Promise<boolean> {
        const query = this.siteRepository.createQueryBuilder("site")
            .where("site.domain = :domain", { domain });

        if (excludeId) {
            query.andWhere("site.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }
}
