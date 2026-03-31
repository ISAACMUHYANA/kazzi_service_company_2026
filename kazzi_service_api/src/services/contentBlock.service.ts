import { AppDataSource } from "../config/database";
import { ContentBlock, BlockType, BlockStatus } from "../models/ContentBlock.model";

export class ContentBlockService {
    private blockRepository = AppDataSource.getRepository(ContentBlock);

    async getAllBlocks(siteId?: string, type?: BlockType, category?: string): Promise<ContentBlock[]> {
        const query = this.blockRepository.createQueryBuilder("block")
            .leftJoinAndSelect("block.site", "site")
            .leftJoinAndSelect("block.createdBy", "createdBy")
            .orderBy("block.createdAt", "DESC");

        if (siteId) {
            query.andWhere("block.siteId = :siteId", { siteId });
        }

        if (type) {
            query.andWhere("block.type = :type", { type });
        }

        if (category) {
            query.andWhere("block.category = :category", { category });
        }

        return await query.getMany();
    }

    async getActiveBlocks(siteId: string): Promise<ContentBlock[]> {
        return await this.blockRepository.find({
            where: {
                siteId,
                status: BlockStatus.ACTIVE
            },
            relations: ["site"],
            order: { createdAt: "DESC" }
        });
    }

    async getGlobalBlocks(siteId: string): Promise<ContentBlock[]> {
        return await this.blockRepository.find({
            where: {
                siteId,
                isGlobal: true,
                status: BlockStatus.ACTIVE
            },
            relations: ["site"]
        });
    }

    async getBlockById(id: string): Promise<ContentBlock | null> {
        return await this.blockRepository.findOne({
            where: { id },
            relations: ["site", "createdBy"]
        });
    }

    async getBlockByIdentifier(identifier: string, siteId: string): Promise<ContentBlock | null> {
        return await this.blockRepository.findOne({
            where: { identifier, siteId },
            relations: ["site"]
        });
    }

    async getBlocksByTag(tag: string, siteId: string): Promise<ContentBlock[]> {
        const blocks = await this.blockRepository.find({
            where: { siteId, status: BlockStatus.ACTIVE },
            relations: ["site"]
        });

        return blocks.filter(block => block.tags && block.tags.includes(tag));
    }

    async createBlock(data: Partial<ContentBlock>): Promise<ContentBlock> {
        const block = this.blockRepository.create(data);
        return await this.blockRepository.save(block);
    }

    async updateBlock(id: string, data: Partial<ContentBlock>): Promise<ContentBlock | null> {
        const block = await this.blockRepository.findOne({ where: { id } });
        if (!block) return null;

        Object.assign(block, data);
        return await this.blockRepository.save(block);
    }

    async deleteBlock(id: string): Promise<boolean> {
        const result = await this.blockRepository.delete(id);
        return result.affected !== 0;
    }

    async toggleBlockStatus(id: string): Promise<ContentBlock | null> {
        const block = await this.blockRepository.findOne({ where: { id } });
        if (!block) return null;

        block.status = block.status === BlockStatus.ACTIVE ? BlockStatus.INACTIVE : BlockStatus.ACTIVE;
        return await this.blockRepository.save(block);
    }

    async duplicateBlock(id: string, newIdentifier: string): Promise<ContentBlock | null> {
        const originalBlock = await this.blockRepository.findOne({ where: { id } });
        if (!originalBlock) return null;

        const { id: _, createdAt, updatedAt, ...blockData } = originalBlock;
        
        const duplicatedBlock = this.blockRepository.create({
            ...blockData,
            identifier: newIdentifier,
            name: `${originalBlock.name} (copie)`
        });

        return await this.blockRepository.save(duplicatedBlock);
    }

    async isIdentifierExists(identifier: string, siteId: string, excludeId?: string): Promise<boolean> {
        const query = this.blockRepository.createQueryBuilder("block")
            .where("block.identifier = :identifier", { identifier })
            .andWhere("block.siteId = :siteId", { siteId });

        if (excludeId) {
            query.andWhere("block.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }

    async getBlocksByCategory(category: string, siteId: string): Promise<ContentBlock[]> {
        return await this.blockRepository.find({
            where: {
                category,
                siteId,
                status: BlockStatus.ACTIVE
            },
            relations: ["site"],
            order: { createdAt: "DESC" }
        });
    }
}
