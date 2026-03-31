import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Site } from "./Site.model";
import { User } from "./User.model";

export enum BlockType {
    TEXT = "TEXT",                    // Bloc de texte simple
    HTML = "HTML",                    // HTML personnalisé
    IMAGE = "IMAGE",                  // Image seule
    IMAGE_TEXT = "IMAGE_TEXT",        // Image + Texte
    VIDEO = "VIDEO",                  // Vidéo (YouTube, Vimeo, etc.)
    GALLERY = "GALLERY",              // Galerie d'images
    SLIDER = "SLIDER",                // Slider/Carousel
    CTA = "CTA",                      // Call-to-Action (bouton)
    TESTIMONIAL = "TESTIMONIAL",      // Témoignage
    FAQ = "FAQ",                      // Questions-Réponses
    TEAM_MEMBER = "TEAM_MEMBER",      // Membre d'équipe
    FEATURE = "FEATURE",              // Fonctionnalité/Service
    STATS = "STATS",                  // Statistiques
    CONTACT_INFO = "CONTACT_INFO",    // Informations de contact
    SOCIAL_LINKS = "SOCIAL_LINKS",    // Liens réseaux sociaux
    FORM = "FORM",                    // Formulaire
    MAP = "MAP",                      // Carte Google Maps
    CUSTOM = "CUSTOM"                 // Bloc personnalisé
}

export enum BlockStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE"
}

@Entity("content_blocks")
export class ContentBlock {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    identifier: string;  // Identifiant unique pour référencer le bloc (ex: "header-main", "footer-contact")

    @Column({
        type: "enum",
        enum: BlockType,
        default: BlockType.TEXT
    })
    type: BlockType;

    @Column({ type: "text", nullable: true })
    description: string;

    @Column({ type: "json" })
    content: {
        // Contenu flexible selon le type de bloc
        text?: string;
        html?: string;
        title?: string;
        subtitle?: string;
        image?: string;
        images?: string[];
        video?: string;
        videoUrl?: string;
        link?: string;
        linkText?: string;
        buttonText?: string;
        buttonUrl?: string;
        author?: string;
        position?: string;
        rating?: number;
        items?: Array<{
            title?: string;
            description?: string;
            image?: string;
            icon?: string;
            value?: string;
            label?: string;
        }>;
        settings?: {
            alignment?: string;
            backgroundColor?: string;
            textColor?: string;
            padding?: string;
            margin?: string;
            borderRadius?: string;
            animation?: string;
            autoplay?: boolean;
            interval?: number;
        };
    };

    @Column({
        type: "enum",
        enum: BlockStatus,
        default: BlockStatus.ACTIVE
    })
    status: BlockStatus;

    @Column({ default: false })
    isGlobal: boolean;  // Si true, peut être utilisé sur toutes les pages du site

    @Column({ type: "simple-array", nullable: true })
    tags: string[];  // Tags pour organiser les blocs (ex: "header", "footer", "sidebar")

    @Column({ nullable: true })
    category: string;  // Catégorie du bloc (ex: "Navigation", "Hero", "Content")

    @Column({ type: "json", nullable: true })
    styles: {
        className?: string;
        customCSS?: string;
        responsive?: {
            mobile?: any;
            tablet?: any;
            desktop?: any;
        };
    };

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
}
