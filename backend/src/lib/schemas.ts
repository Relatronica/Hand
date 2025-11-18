import { z } from "zod";

export const strokePointSchema = z.tuple([
  z.number().finite(),
  z.number().finite(),
  z.number().min(0).max(1),
  z.number()
]);

export const strokeSchema = z.object({
  id: z.string().uuid(),
  tool: z.enum(["pen", "marker", "pencil"]),
  color: z.string(),
  width: z.number().min(0.5).max(16),
  durationMs: z.number().positive(),
  points: z.array(strokePointSchema).min(2)
});

export const sessionStatsSchema = z.object({
  totalDurationMs: z.number().positive(),
  strokesCount: z.number().int().nonnegative(),
  avgPressure: z.number().min(0).max(1),
  avgSpeed: z.number().nonnegative()
});

export const sessionPayloadSchema = z.object({
  sessionId: z.string().uuid(),
  userId: z.string(),
  deviceId: z.string(),
  startedAt: z.number(),
  endedAt: z.number(),
  stats: sessionStatsSchema,
  strokes: z.array(strokeSchema).min(1)
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

