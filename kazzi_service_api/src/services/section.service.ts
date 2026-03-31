import { AppDataSource } from "../config/database";
import { Section, SectionType } from "../models/Section.model";
import { ContentBlock } from "../models/ContentBlock.model";
import { In } from "typeorm";

export class SectionService {
    private sectionRepository = AppDataSource.getRepository(Section);

    async getAllSections(siteId?: string, pageId?: string): Promise<Section[]> {
        const query = this.sectionRepository.createQueryBuilder("section")
            .leftJoinAndSelect("section.site", "site")
            .leftJoinAndSelect("section.page", "page")
            .leftJoinAndSelect("section.blocks", "blocks")
            .orderBy("section.order", "ASC");

        if (siteId) {
            query.andWhere("section.siteId = :siteId", { siteId });
        }

        if (pageId) {
            query.andWhere("section.pageId = :pageId", { pageId });
        }

        return await query.getMany();
    }

    async getVisibleSections(siteId: string, pageId?: string): Promise<Section[]> {
        const query = this.sectionRepository.createQueryBuilder("section")
            .leftJoinAndSelect("section.blocks", "blocks")
            .where("section.siteId = :siteId", { siteId })
            .andWhere("section.isVisible = :isVisible", { isVisible: true })
            .orderBy("section.order", "ASC");

        if (pageId) {
            query.andWhere("section.pageId = :pageId", { pageId });
        }

        return await query.getMany();
    }

    async getSectionById(id: string): Promise<Section | null> {
        return await this.sectionRepository.findOne({
            where: { id },
            relations: ["site", "page", "blocks"]
        });
    }

    async getSectionsByType(type: SectionType, siteId: string): Promise<Section[]> {
        return await this.sectionRepository.find({
            where: { type, siteId },
            relations: ["blocks"],
            order: { order: "ASC" }
        });
    }

    async createSection(data: Partial<Section>): Promise<Section> {
        const section = this.sectionRepository.create(data);
        return await this.sectionRepository.save(section);
    }

    async updateSection(id: string, data: Partial<Section>): Promise<Section | null> {
        const section = await this.sectionRepository.findOne({ 
            where: { id },
            relations: ["blocks"]
        });
        if (!section) return null;

        Object.assign(section, data);
        return await this.sectionRepository.save(section);
    }

    async deleteSection(id: string): Promise<boolean> {
        const result = await this.sectionRepository.delete(id);
        return result.affected !== 0;
    }

    async toggleVisibility(id: string): Promise<Section | null> {
        const section = await this.sectionRepository.findOne({ where: { id } });
        if (!section) return null;

        section.isVisible = !section.isVisible;
        return await this.sectionRepository.save(section);
    }

    async reorderSections(sectionOrders: Array<{ id: string; order: number }>): Promise<boolean> {
        try {
            for (const { id, order } of sectionOrders) {
                await this.sectionRepository.update(id, { order });
            }
            return true;
        } catch (error) {
            return false;
        }
    }

    async addBlocksToSection(sectionId: string, blockIds: string[]): Promise<Section | null> {
        const section = await this.sectionRepository.findOne({
            where: { id: sectionId },
            relations: ["blocks"]
        });
        if (!section) return null;

        // Récupérer les blocs à ajouter
        const blockRepository = AppDataSource.getRepository(ContentBlock);
        const blocksToAdd = await blockRepository.find({
            where: { id: In(blockIds) }
        });

        // Ajouter les nouveaux blocs sans supprimer les existants
        section.blocks = [...section.blocks, ...blocksToAdd];
        return await this.sectionRepository.save(section);
    }

    async removeBlockFromSection(sectionId: string, blockId: string): Promise<Section | null> {
        const section = await this.sectionRepository.findOne({
            where: { id: sectionId },
            relations: ["blocks"]
        });
        if (!section) return null;

        section.blocks = section.blocks.filter(block => block.id !== blockId);
        return await this.sectionRepository.save(section);
    }

    async duplicateSection(id: string): Promise<Section | null> {
        const originalSection = await this.sectionRepository.findOne({
            where: { id },
            relations: ["blocks"]
        });
        if (!originalSection) return null;

        const { id: _, createdAt, updatedAt, ...sectionData } = originalSection;
        
        const duplicatedSection = this.sectionRepository.create({
            ...sectionData,
            name: `${originalSection.name} (copie)`,
            blocks: originalSection.blocks
        });

        return await this.sectionRepository.save(duplicatedSection);
    }
}
