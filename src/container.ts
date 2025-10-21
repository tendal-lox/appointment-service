import { createContainer, asFunction, asClass, asValue, InjectionMode } from 'awilix';
import { createDataSource } from '../ormconfig.js';
import { AppointmentRepositoryImpl } from './adapters/typeorm/appointmentRepositoryImpl.js';
import { CreateAppointment } from './usecases/createAppoinment.js';
import { GetAppointmentById } from './usecases/getAppointmentById.js';
import dotenv from 'dotenv';
import * as process from "node:process";
dotenv.config();

export const container = createContainer({
    injectionMode: InjectionMode.PROXY, // ⟵ بهتر برای پارامترهای شیء‌ای
    strict: true
});

const ds = await createDataSource({ config: process.env })

container.register({
    // values
    config: asValue(process.env),
    dataSource: asValue(ds),

    // per request
    appointmentRepository: asClass(AppointmentRepositoryImpl).scoped(),
    createAppointmentUseCase: asClass(CreateAppointment).scoped(),
    getAppointmentUseCase: asClass(GetAppointmentById).scoped(),
});

// بوت اولیه: حتماً یک بار resolve را await کن تا DataSource initialize شود
export async function bootstrapContainer() {
    await container.cradle.dataSource; // نخستین دسترسی، فکتوری را اجرا و init می‌کند
    return container;
}
