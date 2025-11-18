"use client";

import { useMemo } from "react";
import {
  selectStats,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";

export function SessionStats() {
  const stats = useStrokeStore(selectStats);
  const strokes = useStrokeStore(selectStrokes);

  const derived = useMemo(() => {
    if (!strokes.length) {
      return { avgDuration: 0, avgSpeed: 0 };
    }
    const totalPoints = strokes.reduce((acc, stroke) => acc + stroke.points.length, 0);
    const avgDuration = stats.totalDurationMs / strokes.length;
    const avgSpeed = totalPoints / Math.max(stats.totalDurationMs / 1000, 1);
    return { avgDuration, avgSpeed };
  }, [stats.totalDurationMs, strokes]);

  return (
    <div className="card">
      <h3>Monitor Studio</h3>
      <p className="status">Draft locale · non inviato</p>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <Metric label="Stroke" value={strokes.length.toString()} />
        <Metric label="Durata media" value={`${Math.round(derived.avgDuration)} ms`} />
        <Metric label="Punti/s" value={derived.avgSpeed.toFixed(1)} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="status" style={{ marginBottom: "0.2rem" }}>
        {label}
      </p>
      <p style={{ fontSize: "1.5rem", margin: 0 }}>{value}</p>
    </div>
  );
}

