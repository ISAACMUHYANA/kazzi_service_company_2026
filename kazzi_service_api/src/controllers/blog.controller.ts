import { Request, Response } from "express";
import { BlogPostService } from "../services/blogPost.service";
import { CategoryService } from "../services/category.service";
import { TagService } from "../services/tag.service";
import { BlogPost, BlogPostStatus } from "../models/BlogPost.model";
import { Category } from "../models/Category.model";
import { Tag } from "../models/Tag.model";

export class BlogController {
    private blogPostService: BlogPostService;
    private categoryService: CategoryService;
    private tagService: TagService;

    constructor() {
        this.blogPostService = new BlogPostService();
        this.categoryService = new CategoryService();
        this.tagService = new TagService();
    }

    // ==================== BLOG POSTS ====================

    getAllBlogPosts = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId, categoryId } = req.query;
            const posts = await this.blogPostService.getAllBlogPosts(
                siteId as string,
                categoryId as string
            );
            
            res.json({
                message: "Articles récupérés avec succès",
                data: posts,
                total: posts.length
            });
        } catch (error) {
            console.error("Error fetching blog posts:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des articles",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getPublishedBlogPosts = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId, categoryId } = req.query;
            const posts = await this.blogPostService.getPublishedBlogPosts(
                siteId as string,
                categoryId as string
            );
            
            res.json({
                message: "Articles publiés récupérés avec succès",
                data: posts
            });
        } catch (error) {
            console.error("Error fetching published posts:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des articles publiés",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getFeaturedPosts = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.params;
            const { limit } = req.query;
            const posts = await this.blogPostService.getFeaturedPosts(
                siteId,
                limit ? parseInt(limit as string) : 5
            );
            
            res.json({
                message: "Articles en vedette récupérés avec succès",
                data: posts
            });
        } catch (error) {
            console.error("Error fetching featured posts:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des articles en vedette",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlogPostById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const post = await this.blogPostService.getBlogPostById(id);

            if (!post) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            res.json({
                message: "Article récupéré avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error fetching blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getBlogPostBySlug = async (req: Request, res: Response): Promise<void> => {
        try {
            const { slug } = req.params;
            const { siteId } = req.query;
            const post = await this.blogPostService.getBlogPostBySlug(slug, siteId as string);

            if (!post) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            // Incrémenter le compteur de vues
            await this.blogPostService.incrementViewCount(post.id);

            res.json({
                message: "Article récupéré avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error fetching blog post by slug:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    createBlogPost = async (req: Request, res: Response): Promise<void> => {
        try {
            const { title, slug, excerpt, content, siteId, categoryId, status, seo, allowComments, isFeatured, tagNames } = req.body;
            const user = (req as any).user;
            const file = (req as any).file;

            if (!title || !slug || !content || !siteId) {
                res.status(400).json({ error: "Le titre, slug, contenu et siteId sont requis" });
                return;
            }

            const slugExists = await this.blogPostService.isSlugExists(slug, siteId);
            if (slugExists) {
                res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                return;
            }

            let featuredImageUrl: string | undefined;
            if (file) {
                featuredImageUrl = `/uploads/images/${file.filename}`;
            }

            let parsedSeo = seo;
            if (typeof seo === 'string') {
                try {
                    parsedSeo = JSON.parse(seo);
                } catch (e) {
                    parsedSeo = undefined;
                }
            }

            // Gérer les tags
            let tags: Tag[] = [];
            if (tagNames) {
                const tagNamesArray = typeof tagNames === 'string' ? JSON.parse(tagNames) : tagNames;
                tags = await this.tagService.getOrCreateTags(tagNamesArray, siteId);
            }

            const postData: Partial<BlogPost> = {
                title,
                slug,
                excerpt,
                content,
                siteId,
                categoryId,
                featuredImage: featuredImageUrl,
                status: status || BlogPostStatus.DRAFT,
                seo: parsedSeo,
                allowComments: allowComments !== undefined ? allowComments : true,
                isFeatured: isFeatured || false,
                authorId: user?.id,
                tags
            };

            const post = await this.blogPostService.createBlogPost(postData);

            res.status(201).json({
                message: "Article créé avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error creating blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    updateBlogPost = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { title, slug, excerpt, content, siteId, categoryId, status, seo, allowComments, isFeatured, tagNames } = req.body;
            const file = (req as any).file;

            if (slug && siteId) {
                const slugExists = await this.blogPostService.isSlugExists(slug, siteId, id);
                if (slugExists) {
                    res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                    return;
                }
            }

            let featuredImageUrl: string | undefined;
            if (file) {
                featuredImageUrl = `/uploads/images/${file.filename}`;
            }

            let parsedSeo = seo;
            if (typeof seo === 'string') {
                try {
                    parsedSeo = JSON.parse(seo);
                } catch (e) {
                    parsedSeo = undefined;
                }
            }

            // Gérer les tags
            let tags: Tag[] | undefined;
            if (tagNames && siteId) {
                const tagNamesArray = typeof tagNames === 'string' ? JSON.parse(tagNames) : tagNames;
                tags = await this.tagService.getOrCreateTags(tagNamesArray, siteId);
            }

            const updateData: Partial<BlogPost> = {
                title,
                slug,
                excerpt,
                content,
                categoryId,
                ...(featuredImageUrl && { featuredImage: featuredImageUrl }),
                status,
                seo: parsedSeo,
                allowComments,
                isFeatured,
                ...(tags && { tags })
            };

            const post = await this.blogPostService.updateBlogPost(id, updateData);

            if (!post) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            res.json({
                message: "Article mis à jour avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error updating blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    deleteBlogPost = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.blogPostService.deleteBlogPost(id);

            if (!deleted) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    publishBlogPost = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const post = await this.blogPostService.publishBlogPost(id);

            if (!post) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            res.json({
                message: "Article publié avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error publishing blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de la publication de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    archiveBlogPost = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const post = await this.blogPostService.archiveBlogPost(id);

            if (!post) {
                res.status(404).json({ error: "Article non trouvé" });
                return;
            }

            res.json({
                message: "Article archivé avec succès",
                data: post
            });
        } catch (error) {
            console.error("Error archiving blog post:", error);
            res.status(500).json({ 
                error: "Erreur lors de l'archivage de l'article",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getPostsByTag = async (req: Request, res: Response): Promise<void> => {
        try {
            const { tagId } = req.params;
            const { siteId } = req.query;
            const posts = await this.blogPostService.getPostsByTag(tagId, siteId as string);

            res.json({
                message: "Articles récupérés avec succès",
                data: posts
            });
        } catch (error) {
            console.error("Error fetching posts by tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des articles",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    // ==================== CATEGORIES ====================

    getAllCategories = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.query;
            const categories = await this.categoryService.getAllCategories(siteId as string);
            
            res.json({
                message: "Catégories récupérées avec succès",
                data: categories
            });
        } catch (error) {
            console.error("Error fetching categories:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des catégories",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getCategoryById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const category = await this.categoryService.getCategoryById(id);

            if (!category) {
                res.status(404).json({ error: "Catégorie non trouvée" });
                return;
            }

            res.json({
                message: "Catégorie récupérée avec succès",
                data: category
            });
        } catch (error) {
            console.error("Error fetching category:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération de la catégorie",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    createCategory = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, slug, description, color, icon, order, siteId } = req.body;
            const user = (req as any).user;

            if (!name || !slug || !siteId) {
                res.status(400).json({ error: "Le nom, slug et siteId sont requis" });
                return;
            }

            const slugExists = await this.categoryService.isSlugExists(slug, siteId);
            if (slugExists) {
                res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                return;
            }

            const categoryData: Partial<Category> = {
                name,
                slug,
                description,
                color,
                icon,
                order: order || 0,
                siteId,
                createdById: user?.id
            };

            const category = await this.categoryService.createCategory(categoryData);

            res.status(201).json({
                message: "Catégorie créée avec succès",
                data: category
            });
        } catch (error) {
            console.error("Error creating category:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création de la catégorie",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    updateCategory = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { name, slug, description, color, icon, order, siteId } = req.body;

            if (slug && siteId) {
                const slugExists = await this.categoryService.isSlugExists(slug, siteId, id);
                if (slugExists) {
                    res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                    return;
                }
            }

            const updateData: Partial<Category> = {
                name,
                slug,
                description,
                color,
                icon,
                order
            };

            const category = await this.categoryService.updateCategory(id, updateData);

            if (!category) {
                res.status(404).json({ error: "Catégorie non trouvée" });
                return;
            }

            res.json({
                message: "Catégorie mise à jour avec succès",
                data: category
            });
        } catch (error) {
            console.error("Error updating category:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour de la catégorie",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    deleteCategory = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.categoryService.deleteCategory(id);

            if (!deleted) {
                res.status(404).json({ error: "Catégorie non trouvée" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting category:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression de la catégorie",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    // ==================== TAGS ====================

    getAllTags = async (req: Request, res: Response): Promise<void> => {
        try {
            const { siteId } = req.query;
            const tags = await this.tagService.getAllTags(siteId as string);
            
            res.json({
                message: "Tags récupérés avec succès",
                data: tags
            });
        } catch (error) {
            console.error("Error fetching tags:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération des tags",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    getTagById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const tag = await this.tagService.getTagById(id);

            if (!tag) {
                res.status(404).json({ error: "Tag non trouvé" });
                return;
            }

            res.json({
                message: "Tag récupéré avec succès",
                data: tag
            });
        } catch (error) {
            console.error("Error fetching tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la récupération du tag",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    createTag = async (req: Request, res: Response): Promise<void> => {
        try {
            const { name, slug, color, siteId } = req.body;

            if (!name || !slug || !siteId) {
                res.status(400).json({ error: "Le nom, slug et siteId sont requis" });
                return;
            }

            const slugExists = await this.tagService.isSlugExists(slug, siteId);
            if (slugExists) {
                res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                return;
            }

            const tagData: Partial<Tag> = {
                name,
                slug,
                color,
                siteId
            };

            const tag = await this.tagService.createTag(tagData);

            res.status(201).json({
                message: "Tag créé avec succès",
                data: tag
            });
        } catch (error) {
            console.error("Error creating tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la création du tag",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    updateTag = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { name, slug, color, siteId } = req.body;

            if (slug && siteId) {
                const slugExists = await this.tagService.isSlugExists(slug, siteId, id);
                if (slugExists) {
                    res.status(409).json({ error: "Ce slug est déjà utilisé pour ce site" });
                    return;
                }
            }

            const updateData: Partial<Tag> = {
                name,
                slug,
                color
            };

            const tag = await this.tagService.updateTag(id, updateData);

            if (!tag) {
                res.status(404).json({ error: "Tag non trouvé" });
                return;
            }

            res.json({
                message: "Tag mis à jour avec succès",
                data: tag
            });
        } catch (error) {
            console.error("Error updating tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la mise à jour du tag",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };

    deleteTag = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const deleted = await this.tagService.deleteTag(id);

            if (!deleted) {
                res.status(404).json({ error: "Tag non trouvé" });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error("Error deleting tag:", error);
            res.status(500).json({ 
                error: "Erreur lors de la suppression du tag",
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    };
}
