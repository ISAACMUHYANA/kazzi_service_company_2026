import { AppDataSource } from "../config/database";
import { Tag } from "../models/Tag.model";

export class TagService {
    private tagRepository = AppDataSource.getRepository(Tag);

    async getAllTags(siteId?: string): Promise<Tag[]> {
        const query = this.tagRepository.createQueryBuilder("tag")
            .leftJoinAndSelect("tag.site", "site")
            .orderBy("tag.name", "ASC");

        if (siteId) {
            query.where("tag.siteId = :siteId", { siteId });
        }

        return await query.getMany();
    }

    async getTagById(id: string): Promise<Tag | null> {
        return await this.tagRepository.findOne({
            where: { id },
            relations: ["site"]
        });
    }

    async getTagBySlug(slug: string, siteId?: string): Promise<Tag | null> {
        const query = this.tagRepository.createQueryBuilder("tag")
            .where("tag.slug = :slug", { slug });

        if (siteId) {
            query.andWhere("tag.siteId = :siteId", { siteId });
        }

        return await query.getOne();
    }

    async createTag(data: Partial<Tag>): Promise<Tag> {
        const tag = this.tagRepository.create(data);
        return await this.tagRepository.save(tag);
    }

    async updateTag(id: string, data: Partial<Tag>): Promise<Tag | null> {
        const tag = await this.tagRepository.findOne({ where: { id } });
        if (!tag) return null;

        Object.assign(tag, data);
        return await this.tagRepository.save(tag);
    }

    async deleteTag(id: string): Promise<boolean> {
        const result = await this.tagRepository.delete(id);
        return result.affected !== 0;
    }

    async isSlugExists(slug: string, siteId: string, excludeId?: string): Promise<boolean> {
        const query = this.tagRepository.createQueryBuilder("tag")
            .where("tag.slug = :slug", { slug })
            .andWhere("tag.siteId = :siteId", { siteId });

        if (excludeId) {
            query.andWhere("tag.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }

    async getOrCreateTags(tagNames: string[], siteId: string): Promise<Tag[]> {
        const tags: Tag[] = [];

        for (const name of tagNames) {
            const slug = name.toLowerCase().replace(/\s+/g, '-');
            let tag = await this.getTagBySlug(slug, siteId);

            if (!tag) {
                tag = await this.createTag({ name, slug, siteId });
            }

            tags.push(tag);
        }

        return tags;
    }
}
