import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable } from "typeorm";
import { Site } from "./Site.model";
import { User } from "./User.model";
import { Category } from "./Category.model";
import { Tag } from "./Tag.model";

export enum BlogPostStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    ARCHIVED = "ARCHIVED"
}

@Entity("blog_posts")
export class BlogPost {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    title: string;

    @Column({ unique: true })
    slug: string;

    @Column({ type: "text", nullable: true })
    excerpt: string;

    @Column({ type: "text" })
    content: string;

    @Column({ nullable: true })
    featuredImage: string;

    @Column({
        type: "enum",
        enum: BlogPostStatus,
        default: BlogPostStatus.DRAFT
    })
    status: BlogPostStatus;

    @Column({ default: 0 })
    viewCount: number;

    @Column({ type: "json", nullable: true })
    seo: {
        metaTitle?: string;
        metaDescription?: string;
        metaKeywords?: string;
        ogImage?: string;
    };

    @Column({ default: true })
    allowComments: boolean;

    @Column({ default: false })
    isFeatured: boolean;

    // Relation avec Site
    @Column()
    siteId: string;

    @ManyToOne(() => Site, { onDelete: "CASCADE" })
    @JoinColumn({ name: "siteId" })
    site: Site;

    // Relation avec Category
    @Column({ nullable: true })
    categoryId: string;

    @ManyToOne(() => Category)
    @JoinColumn({ name: "categoryId" })
    category: Category;

    // Relation Many-to-Many avec Tags
    @ManyToMany(() => Tag, tag => tag.blogPosts)
    @JoinTable({
        name: "blog_post_tags",
        joinColumn: { name: "blogPostId", referencedColumnName: "id" },
        inverseJoinColumn: { name: "tagId", referencedColumnName: "id" }
    })
    tags: Tag[];

    // Auteur
    @Column()
    authorId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "authorId" })
    author: User;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ type: "timestamp", nullable: true })
    publishedAt: Date;
}
