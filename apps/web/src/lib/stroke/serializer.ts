import type { StrokePath, StrokePayload } from "./types";

export function serializeStrokes(strokes: StrokePath[]): StrokePayload[] {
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

