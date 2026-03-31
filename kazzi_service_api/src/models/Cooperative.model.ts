import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";

export enum Sector {
    AGRICULTURE = "AGRICULTURE",
    COMMERCE = "COMMERCE",
    ARTISANAT = "ARTISANAT",
    TRANSPORT = "TRANSPORT",
    EDUCATION = "EDUCATION",
    SANTE = "SANTE",
    TECHNOLOGIE = "TECHNOLOGIE",
    AUTRE = "AUTRE"
}

@Entity("cooperatives")
export class Cooperative {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    name: string;

    @Column({
        type: "enum",
        enum: Sector
    })
    sector: Sector;

    @Column({ nullable: true })
    description: string;

    @Column({ nullable: true })
    address: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    email: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany("CooperativeMember", "cooperative")
    members: any[];
}
