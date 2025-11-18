import type {
  SessionPayload,
  SessionStatsPayload,
  StrokePath,
  StrokePayload
} from "./types";

interface BuildPayloadOptions {
  strokes: StrokePath[];
  userId?: string;
  deviceId?: string;
  sessionStartedAt?: number;
}

export function buildSessionPayload({
  strokes,
  userId = "demo-user",
  deviceId = "demo-device",
  sessionStartedAt
}: BuildPayloadOptions): SessionPayload {
  if (!strokes.length) {
    throw new Error("Nessun stroke disponibile");
  }

  const startedAt = sessionStartedAt ?? Date.now();
  const endedAt = Date.now();
  const serializedStrokes = serializeStrokes(strokes);
  
  if (!serializedStrokes.length) {
    throw new Error("Nessuno stroke valido (serve almeno 2 punti per stroke)");
  }

  const stats = deriveStats(strokes, endedAt - startedAt);
  
  return {
    sessionId: crypto.randomUUID(),
    userId,
    deviceId,
    startedAt: Math.round(startedAt),
    endedAt: Math.round(endedAt),
    stats: {
      totalDurationMs: Math.max(1, stats.totalDurationMs),
      strokesCount: serializedStrokes.length,
      avgPressure: Math.max(0, Math.min(1, stats.avgPressure)),
      avgSpeed: Math.max(0, stats.avgSpeed)
    },
    strokes: serializedStrokes
  };
}

function deriveStats(strokes: StrokePath[], totalDurationMs: number): SessionStatsPayload {
  const strokesCount = strokes.length;
  if (!strokesCount) {
    return {
      totalDurationMs: 0,
      strokesCount: 0,
      avgPressure: 0,
      avgSpeed: 0
    };
  }

  const totalPressure = strokes.reduce(
    (acc, stroke) =>
      acc + stroke.points.reduce((sum, point) => sum + (point.pressure ?? 0), 0),
    0
  );
  const totalPoints = strokes.reduce((acc, stroke) => acc + stroke.points.length, 0);

  return {
    totalDurationMs,
    strokesCount,
    avgPressure: totalPressure / totalPoints || 0,
    avgSpeed: totalPoints / Math.max(totalDurationMs / 1000, 1)
  };
}

function serializeStrokes(strokes: StrokePath[]): StrokePayload[] {
  return strokes
    .filter((stroke) => stroke.points.length >= 2)
    .map((stroke) => ({
      id: stroke.id,
      tool: stroke.tool,
      color: stroke.color,
      width: Math.max(0.5, Math.min(16, stroke.width)),
      durationMs: Math.max(1, stroke.durationMs),
      points: stroke.points.map((point) => {
        const x = Number.isFinite(point.x) ? Number(point.x.toFixed(2)) : 0;
        const y = Number.isFinite(point.y) ? Number(point.y.toFixed(2)) : 0;
        const pressure = Number.isFinite(point.pressure)
          ? Math.max(0, Math.min(1, Number(point.pressure.toFixed(3))))
          : 0.5;
        const t = Number.isFinite(point.t) ? Math.round(point.t) : 0;
        return [x, y, pressure, t] as [number, number, number, number];
      })
    }));
}

