import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";

export enum MemberStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    SUSPENDED = "SUSPENDED"
}

@Entity("cooperative_members")
export class CooperativeMember {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    userId: string;

    @Column()
    cooperativeId: string;

    @CreateDateColumn()
    joinedAt: Date;

    @Column({
        type: "enum",
        enum: MemberStatus,
        default: MemberStatus.ACTIVE
    })
    status: MemberStatus;

    @ManyToOne("User", "cooperatives", { onDelete: "CASCADE" })
    @JoinColumn({ name: "userId" })
    user: any;

    @ManyToOne("Cooperative", "members", { onDelete: "CASCADE" })
    @JoinColumn({ name: "cooperativeId" })
    cooperative: any;
}
