import "reflect-metadata";
import * as dotenv from "dotenv";
dotenv.config();
import { buildServer } from "./server.js";
import { bootstrapContainer } from "./container.js";

const PORT = Number(process.env.PORT || 4000);

async function bootstrap() {
    await bootstrapContainer();  // DataSource init می‌شود
    const server = await buildServer();
    await server.listen({ port: PORT, host: "127.0.0.1" });
    console.log(`Server listening on ${PORT}`);
}

bootstrap().catch((err) => {
    console.error("Failed to start", err);
    process.exit(1);
});
