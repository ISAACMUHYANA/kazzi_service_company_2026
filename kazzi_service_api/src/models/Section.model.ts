import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable } from "typeorm";
import { Site } from "./Site.model";
import { Page } from "./Page.model";
import { ContentBlock } from "./ContentBlock.model";

export enum SectionType {
    HEADER = "HEADER",
    HERO = "HERO",
    CONTENT = "CONTENT",
    SIDEBAR = "SIDEBAR",
    FOOTER = "FOOTER",
    CUSTOM = "CUSTOM"
}

@Entity("sections")
export class Section {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({
        type: "enum",
        enum: SectionType,
        default: SectionType.CONTENT
    })
    type: SectionType;

    @Column({ default: 0 })
    order: number;

    @Column({ type: "json", nullable: true })
    layout: {
        columns?: number;
        gridTemplate?: string;
        gap?: string;
        containerWidth?: string;
    };

    @Column({ type: "json", nullable: true })
    styles: {
        backgroundColor?: string;
        backgroundImage?: string;
        padding?: string;
        margin?: string;
        className?: string;
        customCSS?: string;
    };

    @Column({ default: true })
    isVisible: boolean;

    // Relation avec Site
    @Column()
    siteId: string;

    @ManyToOne(() => Site, { onDelete: "CASCADE" })
    @JoinColumn({ name: "siteId" })
    site: Site;

    // Relation avec Page (optionnel - si la section est liée à une page spécifique)
    @Column({ nullable: true })
    pageId: string;

    @ManyToOne(() => Page, { nullable: true, onDelete: "CASCADE" })
    @JoinColumn({ name: "pageId" })
    page: Page;

    // Relation Many-to-Many avec ContentBlocks
    @ManyToMany(() => ContentBlock)
    @JoinTable({
        name: "section_blocks",
        joinColumn: { name: "sectionId", referencedColumnName: "id" },
        inverseJoinColumn: { name: "blockId", referencedColumnName: "id" }
    })
    blocks: ContentBlock[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
