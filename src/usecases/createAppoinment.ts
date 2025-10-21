import { Appointment } from "../domain/appointment.js";
import { AppointmentRepository } from "../ports/appointmentRepository.js";

export class CreateAppointment {
    private repo: AppointmentRepository;
    constructor({ appointmentRepository }: { appointmentRepository: AppointmentRepository }) {
        this.repo = appointmentRepository
    }

    async execute(input: {
        title: string;
        reservedById: number;
        reservedDoctorId: number;
        startAt: any;
        description?: string;
        createdBy?: any;
        updatedBy?: any;
    }): Promise<{ ok: true } | { err: any }> {
        const appointment = new Appointment({
            title: input.title,
            reservedById: input.reservedById,
            reservedDoctorId: input.reservedDoctorId,
            startAt: input.startAt,
            description: input.description
        });

        try {
            await this.repo.save(appointment);
            return { ok: true }
        } catch (e) {
            return { err: e };
        }
    }
}
