import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { User } from "./User.model";

export enum SiteStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    MAINTENANCE = "MAINTENANCE"
}

@Entity("sites")
export class Site {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ unique: true })
    name: string;

    @Column({ unique: true })
    domain: string;

    @Column({ type: "text", nullable: true })
    description: string;

    @Column({ nullable: true })
    logo: string;

    @Column({ nullable: true })
    favicon: string;

    @Column({
        type: "enum",
        enum: SiteStatus,
        default: SiteStatus.ACTIVE
    })
    status: SiteStatus;

    @Column({ type: "json", nullable: true })
    settings: {
        theme?: string;
        primaryColor?: string;
        secondaryColor?: string;
        language?: string;
        timezone?: string;
        seo?: {
            metaTitle?: string;
            metaDescription?: string;
            metaKeywords?: string;
        };
        social?: {
            facebook?: string;
            twitter?: string;
            instagram?: string;
            linkedin?: string;
        };
        contact?: {
            email?: string;
            phone?: string;
            address?: string;
        };
    };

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
