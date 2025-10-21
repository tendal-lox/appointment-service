import {Appointment} from '../domain/appointment.js'

export interface AppointmentRepository {
    save(appointment: Appointment): Promise<{ ok: true } | { err: any }>
    findById(id: number): Promise<Appointment | null>
    // findAll(): Promise<Appointment[]>
    // delete(id: number): Promise<void>
    // update(appointment: Partial<Appointment> & { id: string }): Promise<Appointment | null>
}