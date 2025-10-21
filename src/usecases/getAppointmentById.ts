import { Appointment } from "../domain/appointment.js";
import { AppointmentRepository } from "../ports/appointmentRepository.js";

export class GetAppointmentById {
    private repo: AppointmentRepository;
    constructor({ appointmentRepository }: { appointmentRepository: AppointmentRepository }) {
        this.repo = appointmentRepository
    }

  async execute(id: number): Promise<Appointment | null> {
    return this.repo.findById(id);
  }
}
