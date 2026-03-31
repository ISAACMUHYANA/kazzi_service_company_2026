import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Site } from "./Site.model";
import { User } from "./User.model";

export enum PageStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    ARCHIVED = "ARCHIVED"
}

@Entity("pages")
export class Page {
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
        enum: PageStatus,
        default: PageStatus.DRAFT
    })
    status: PageStatus;

    @Column({ default: 0 })
    order: number;

    @Column({ type: "json", nullable: true })
    seo: {
        metaTitle?: string;
        metaDescription?: string;
        metaKeywords?: string;
        ogImage?: string;
    };

    @Column({ nullable: true })
    template: string;

    @Column({ default: false })
    isHomePage: boolean;

    @Column({ nullable: true })
    parentId: string;

    @ManyToOne(() => Page, { nullable: true })
    @JoinColumn({ name: "parentId" })
    parent: Page;

    // Relation avec Site
    @Column()
    siteId: string;

    @ManyToOne(() => Site, { onDelete: "CASCADE" })
    @JoinColumn({ name: "siteId" })
    site: Site;

    // Créateur
    @Column({ nullable: true })
    createdById: string;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: "createdById" })
    createdBy: User;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @Column({ type: "timestamp", nullable: true })
    publishedAt: Date;
}
