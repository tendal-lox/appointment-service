import { DataSource } from "typeorm";
import { AppointmentEntity } from "./src/adapters/typeorm/entities/appoinment.entities.js";

type Env = NodeJS.ProcessEnv;

export async function createDataSource({config}: { config: Env}) {
    const AppDataSource = new DataSource({
        type: "postgres",
        host: config.DB_HOST,
        port: Number(config.DB_PORT || 5432),
        username: config.DB_USER,
        password: config.DB_PASS,
        database: config.DB_NAME,
        synchronize: true, // dev only; in prod use migrations
        logging: false,
        entities: [AppointmentEntity]
    });
    
    return AppDataSource.initialize()
}