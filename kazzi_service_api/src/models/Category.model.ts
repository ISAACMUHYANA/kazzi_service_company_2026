import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from "typeorm";
import { Site } from "./Site.model";
import { User } from "./User.model";

@Entity("categories")
export class Category {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({ unique: true })
    slug: string;

    @Column({ type: "text", nullable: true })
    description: string;

    @Column({ nullable: true })
    color: string;

    @Column({ nullable: true })
    icon: string;

    @Column({ default: 0 })
    order: number;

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
