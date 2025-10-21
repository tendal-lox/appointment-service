import {Appointment} from "../../domain/appointment.js";
import {AppointmentEntity} from './entities/appoinment.entities.js'
import {AppointmentRepository} from '../../ports/appointmentRepository.js'
import { DataSource, Repository } from 'typeorm';

export class AppointmentRepositoryImpl implements AppointmentRepository {
    private repo: Repository<AppointmentEntity>;

    constructor({ dataSource }: { dataSource: DataSource }) {
        this.repo = dataSource.getRepository(AppointmentEntity);
    }
    //این تابع تبدیل انجام می‌دهد تا بقیهٔ سیستم به ORM وابسته نشود (اصل وابستگی معکوس)
    private toDomain(entity: AppointmentEntity): Appointment {
        return new Appointment({
            title: entity.title,
            reservedById: 0,
            reservedDoctorId: 0,
            startAt: new Date(entity.startAt),
            description: entity.description,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt
        });
    }

    async save(appointment: Appointment): Promise<{ ok: true } | { err: any }> {
        try {
            const entity = this.repo.create({
                title: appointment.title,
                reservedById: appointment.reservedById,
                reservedDoctorId: appointment.reservedDoctorId,
                startAt: appointment.startAt,
                description: appointment.description,
                createdAt: new Date(),
                updatedAt: new Date()
            });
            await this.repo.save(entity)
            return Promise.resolve({ ok: true})
        } catch (e) {
            return Promise.resolve({ err: e });
        }
    }

    async findById(id: number): Promise<Appointment | null> {
        try {
            const entity = await this.repo.findOneBy({id});
            if (!entity)
                return null;

            return this.toDomain(entity);
        } catch (e: any) {
            throw new Error('Error finding appointment by id: ' + e);
        }
    }

    async findAll(): Promise<Appointment[]> {
        try {
            const entities = await this.repo.find();
            if (!entities.length)
                return [];

            return entities.map(entity => this.toDomain(entity));
        } catch (e) {
            throw new Error('Error finding all appointments: ' + e);
        }
    }

    async delete(id: number): Promise<void> {
        try {
            const entity = await this.repo.findOneBy({id});
            if (!entity)
                return Promise.resolve();

            await this.repo.softDelete(entity);
            return Promise.resolve();
        } catch (e) {
            throw new Error('Error deleting appointment: ' + e);
        }
    }

    async update(patch: Partial<Appointment> & { id: string }): Promise<Appointment | null> {
        const sanitized = Object.fromEntries(
            Object.entries(patch).filter(([, v]) => v !== undefined)
        ) as any;

        const entity = await this.repo.preload(sanitized as any);
        if (!entity) return null;

        try {
            const saved = await this.repo.save(entity); // hooks/cascades/version اجرا می‌شود
            return this.toDomain(saved);
        } catch (err) {
            throw new Error("Error updating appointment");
        }
    }

}