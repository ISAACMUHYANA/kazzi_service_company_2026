import { AppDataSource } from "../config/database";
import { Category } from "../models/Category.model";

export class CategoryService {
    private categoryRepository = AppDataSource.getRepository(Category);

    async getAllCategories(siteId?: string): Promise<Category[]> {
        const query = this.categoryRepository.createQueryBuilder("category")
            .leftJoinAndSelect("category.site", "site")
            .orderBy("category.order", "ASC")
            .addOrderBy("category.name", "ASC");

        if (siteId) {
            query.where("category.siteId = :siteId", { siteId });
        }

        return await query.getMany();
    }

    async getCategoryById(id: string): Promise<Category | null> {
        return await this.categoryRepository.findOne({
            where: { id },
            relations: ["site", "createdBy"]
        });
    }

    async getCategoryBySlug(slug: string, siteId?: string): Promise<Category | null> {
        const query = this.categoryRepository.createQueryBuilder("category")
            .where("category.slug = :slug", { slug });

        if (siteId) {
            query.andWhere("category.siteId = :siteId", { siteId });
        }

        return await query.getOne();
    }

    async createCategory(data: Partial<Category>): Promise<Category> {
        const category = this.categoryRepository.create(data);
        return await this.categoryRepository.save(category);
    }

    async updateCategory(id: string, data: Partial<Category>): Promise<Category | null> {
        const category = await this.categoryRepository.findOne({ where: { id } });
        if (!category) return null;

        Object.assign(category, data);
        return await this.categoryRepository.save(category);
    }

    async deleteCategory(id: string): Promise<boolean> {
        const result = await this.categoryRepository.delete(id);
        return result.affected !== 0;
    }

    async isSlugExists(slug: string, siteId: string, excludeId?: string): Promise<boolean> {
        const query = this.categoryRepository.createQueryBuilder("category")
            .where("category.slug = :slug", { slug })
            .andWhere("category.siteId = :siteId", { siteId });

        if (excludeId) {
            query.andWhere("category.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }
}
