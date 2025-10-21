import { Entity, PrimaryColumn, Column } from "typeorm";

@Entity({ name: "appointments" })
export class AppointmentEntity {
    @PrimaryColumn()
    id!: number;

    @Column()
    title!: string;

    @Column()
    reservedById!: number;

    @Column()
    reservedDoctorId!: number;

    @Column()
    startAt!: number;

    @Column()
    description?: string;

    @Column({
        type: "timestamp without time zone",
        default: new Date(),
    })
    createdAt!: Date;

    @Column({
        type: "timestamp without time zone",
        default: new Date(),
    })
    updatedAt!: Date;

    @Column({
        nullable: true,
        type: "timestamp without time zone"
    })
    deletedAt?: Date;

    @Column({ nullable: true })
    createdBy?: number;

    @Column({ nullable: true })
    updatedBy?: number;
}