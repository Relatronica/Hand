import { FastifyInstance } from "fastify";

export async function healthRoute(app: FastifyInstance) {
  app.get("/api/health", async () => ({
    status: "ok",
    service: "hand-backend",
    timestamp: Date.now()
  }));
}

