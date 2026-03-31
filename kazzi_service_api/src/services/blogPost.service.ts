import { AppDataSource } from "../config/database";
import { BlogPost, BlogPostStatus } from "../models/BlogPost.model";
import { In } from "typeorm";

export class BlogPostService {
    private blogPostRepository = AppDataSource.getRepository(BlogPost);

    async getAllBlogPosts(siteId?: string, categoryId?: string): Promise<BlogPost[]> {
        const query = this.blogPostRepository.createQueryBuilder("post")
            .leftJoinAndSelect("post.site", "site")
            .leftJoinAndSelect("post.author", "author")
            .leftJoinAndSelect("post.category", "category")
            .leftJoinAndSelect("post.tags", "tags")
            .orderBy("post.createdAt", "DESC");

        if (siteId) {
            query.andWhere("post.siteId = :siteId", { siteId });
        }

        if (categoryId) {
            query.andWhere("post.categoryId = :categoryId", { categoryId });
        }

        return await query.getMany();
    }

    async getPublishedBlogPosts(siteId?: string, categoryId?: string): Promise<BlogPost[]> {
        const query = this.blogPostRepository.createQueryBuilder("post")
            .leftJoinAndSelect("post.author", "author")
            .leftJoinAndSelect("post.category", "category")
            .leftJoinAndSelect("post.tags", "tags")
            .where("post.status = :status", { status: BlogPostStatus.PUBLISHED })
            .orderBy("post.publishedAt", "DESC");

        if (siteId) {
            query.andWhere("post.siteId = :siteId", { siteId });
        }

        if (categoryId) {
            query.andWhere("post.categoryId = :categoryId", { categoryId });
        }

        return await query.getMany();
    }

    async getFeaturedPosts(siteId: string, limit: number = 5): Promise<BlogPost[]> {
        return await this.blogPostRepository.find({
            where: {
                siteId,
                status: BlogPostStatus.PUBLISHED,
                isFeatured: true
            },
            relations: ["author", "category", "tags"],
            order: { publishedAt: "DESC" },
            take: limit
        });
    }

    async getBlogPostById(id: string): Promise<BlogPost | null> {
        return await this.blogPostRepository.findOne({
            where: { id },
            relations: ["site", "author", "category", "tags"]
        });
    }

    async getBlogPostBySlug(slug: string, siteId?: string): Promise<BlogPost | null> {
        const query = this.blogPostRepository.createQueryBuilder("post")
            .leftJoinAndSelect("post.author", "author")
            .leftJoinAndSelect("post.category", "category")
            .leftJoinAndSelect("post.tags", "tags")
            .where("post.slug = :slug", { slug });

        if (siteId) {
            query.andWhere("post.siteId = :siteId", { siteId });
        }

        return await query.getOne();
    }

    async createBlogPost(data: Partial<BlogPost>): Promise<BlogPost> {
        const post = this.blogPostRepository.create(data);
        return await this.blogPostRepository.save(post);
    }

    async updateBlogPost(id: string, data: Partial<BlogPost>): Promise<BlogPost | null> {
        const post = await this.blogPostRepository.findOne({ 
            where: { id },
            relations: ["tags"]
        });
        
        if (!post) return null;

        Object.assign(post, data);
        return await this.blogPostRepository.save(post);
    }

    async deleteBlogPost(id: string): Promise<boolean> {
        const result = await this.blogPostRepository.delete(id);
        return result.affected !== 0;
    }

    async publishBlogPost(id: string): Promise<BlogPost | null> {
        const post = await this.blogPostRepository.findOne({ where: { id } });
        if (!post) return null;

        post.status = BlogPostStatus.PUBLISHED;
        post.publishedAt = new Date();
        return await this.blogPostRepository.save(post);
    }

    async archiveBlogPost(id: string): Promise<BlogPost | null> {
        const post = await this.blogPostRepository.findOne({ where: { id } });
        if (!post) return null;

        post.status = BlogPostStatus.ARCHIVED;
        return await this.blogPostRepository.save(post);
    }

    async incrementViewCount(id: string): Promise<void> {
        await this.blogPostRepository.increment({ id }, "viewCount", 1);
    }

    async isSlugExists(slug: string, siteId: string, excludeId?: string): Promise<boolean> {
        const query = this.blogPostRepository.createQueryBuilder("post")
            .where("post.slug = :slug", { slug })
            .andWhere("post.siteId = :siteId", { siteId });

        if (excludeId) {
            query.andWhere("post.id != :excludeId", { excludeId });
        }

        const count = await query.getCount();
        return count > 0;
    }

    async getPostsByTag(tagId: string, siteId?: string): Promise<BlogPost[]> {
        const query = this.blogPostRepository.createQueryBuilder("post")
            .leftJoinAndSelect("post.author", "author")
            .leftJoinAndSelect("post.category", "category")
            .leftJoinAndSelect("post.tags", "tags")
            .where("tags.id = :tagId", { tagId })
            .andWhere("post.status = :status", { status: BlogPostStatus.PUBLISHED })
            .orderBy("post.publishedAt", "DESC");

        if (siteId) {
            query.andWhere("post.siteId = :siteId", { siteId });
        }

        return await query.getMany();
    }
}
