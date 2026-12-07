import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { loadEnv } from "./lib/env.js";
import { healthRoute } from "./routes/health.js";
import { strokesRoute } from "./routes/strokes.js";
import { roomsRoute } from "./routes/rooms.js";
const env = loadEnv();
async function buildServer() {
    const app = Fastify({
        logger: true
    });
    await app.register(cors, { origin: true });
    await app.register(rateLimit, {
        max: 100,
        timeWindow: "1 minute"
    });
    await app.register(healthRoute);
    await app.register(strokesRoute);
    await app.register(roomsRoute);
    return app;
}
async function start() {
    const app = await buildServer();
    try {
        await app.listen({ port: env.PORT, host: "0.0.0.0" });
        app.log.info(`🚀 Hand backend pronto su http://localhost:${env.PORT}`);
    }
    catch (error) {
        app.log.error(error);
        process.exit(1);
    }
}
if (process.env.NODE_ENV !== "test") {
    void start();
}
export { buildServer };
