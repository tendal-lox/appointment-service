import Fastify, {FastifyInstance} from "fastify";
import mercurius from "mercurius";
import fs from "fs";
import resolvers from "./adapters/graphql/resolvers.js";
import { container } from './container.js'; // کانتینری که ساختیم

export async function buildServer(): Promise<FastifyInstance> {
    const app = Fastify({ logger: true });
    const schema = fs.readFileSync("./src/adapters/graphql/schema.graphql", "utf-8");

    app.register(mercurius, {
        schema,
        resolvers,
        graphiql: true,
        context: (req, reply) => {
            // اینجا کانتینر رو برای هر درخواست یک اسکوپ جدید می‌سازیم
            const scope = container.createScope();

            console.log('123123123123123213', ...scope.cradle);

            return { scope }; // cradle شامل تمام وابستگی‌های per-request است
        }
    });

    app.get("/health", async () => ({ status: "ok" }));
    return app;
}
