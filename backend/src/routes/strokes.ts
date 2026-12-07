import { FastifyInstance } from "fastify";
import { z } from "zod";
import { sessionPayloadSchema } from "../lib/schemas.js";

const commitBodySchema = z.object({
  payload: sessionPayloadSchema,
  digest: z.string(),
  signature: z.string()
});

export async function strokesRoute(app: FastifyInstance) {
  app.post("/api/strokes/commit", async (request, reply) => {
    const parsed = commitBodySchema.safeParse(request.body);
    if (!parsed.success) {
      console.error("Validation error:", JSON.stringify(parsed.error.format(), null, 2));
      return reply.status(400).send({
        error: "invalid_payload",
        details: parsed.error.flatten(),
        issues: parsed.error.issues
      });
    }

    const { payload, digest, signature } = parsed.data;
    const verified = await mockVerifySignature({ payload, digest, signature });
    if (!verified) {
      return reply.status(401).send({ error: "invalid_signature" });
    }

    // TODO: persist payload, enqueue moderation job, etc.
    return reply.status(202).send({
      status: "queued",
      sessionId: payload.sessionId,
      strokes: payload.strokes.length
    });
  });
}

async function mockVerifySignature({
  payload
}: z.infer<typeof commitBodySchema>): Promise<boolean> {
  return Boolean(payload?.sessionId);
}

