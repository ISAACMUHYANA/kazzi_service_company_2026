import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany } from "typeorm";
import { Site } from "./Site.model";
import { BlogPost } from "./BlogPost.model";

@Entity("tags")
export class Tag {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    slug: string;

    @Column({ nullable: true })
    color: string;

    // Relation avec Site
    @Column()
    siteId: string;

    @ManyToOne(() => Site, { onDelete: "CASCADE" })
    @JoinColumn({ name: "siteId" })
    site: Site;

    // Relation Many-to-Many avec BlogPost
    @ManyToMany(() => BlogPost, blogPost => blogPost.tags)
    blogPosts: BlogPost[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
