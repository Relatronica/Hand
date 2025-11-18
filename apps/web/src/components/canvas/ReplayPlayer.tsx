"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { selectStrokes, useStrokeStore } from "@/lib/stroke/store";
import type { StrokePath } from "@/lib/stroke/types";

export function ReplayPlayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useStrokeStore(selectStrokes);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalDuration = strokes.reduce((acc, stroke) => acc + stroke.durationMs, 0);

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    resetCanvas();
  }, [resetCanvas, strokes]);

  useEffect(() => {
    if (!isPlaying || !strokes.length) return;
    let animationFrame: number;
    let startTime = performance.now();
    let strokeIndex = 0;
    let pointIndex = 0;
    resetCanvas();

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const now = performance.now();
      const elapsed = now - startTime;
      setProgress(Math.min(elapsed / totalDuration, 1));

      const stroke = strokes[strokeIndex];
      if (!stroke) {
        setIsPlaying(false);
        return;
      }

      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();

      const points = stroke.points.slice(0, pointIndex + 1);
      points.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();

      pointIndex += 1;
      if (pointIndex >= stroke.points.length) {
        strokeIndex += 1;
        pointIndex = 0;
        setCurrentIndex(strokeIndex);
      }

      if (elapsed < totalDuration) {
        animationFrame = requestAnimationFrame(draw);
      } else {
        setIsPlaying(false);
        setProgress(1);
      }
    };

    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, resetCanvas, strokes, totalDuration]);

  const handlePlay = () => {
    if (!strokes.length) return;
    setIsPlaying(true);
    setProgress(0);
    setCurrentIndex(0);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setProgress(0);
    resetCanvas();
  };

  return (
    <div className="card">
      <h3>Replay</h3>
      <p className="status">
        {strokes.length ? `${strokes.length} stroke registrati` : "Nessun stroke registrato"}
      </p>

      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: 200,
          borderRadius: "16px",
          border: "1px solid rgba(255,255,255,0.08)",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))"
        }}
      />

      <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
        <button
          type="button"
          onClick={handlePlay}
          disabled={!strokes.length || isPlaying}
          style={buttonStyle}
        >
          Play
        </button>
        <button
          type="button"
          onClick={handleStop}
          disabled={!strokes.length}
          style={buttonStyle}
        >
          Stop
        </button>
      </div>

      <div style={{ marginTop: "0.75rem" }}>
        <div
          style={{
            height: 4,
            borderRadius: 999,
            background: "rgba(255,255,255,0.07)"
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: 999,
              background: "rgba(244,241,236,0.9)"
            }}
          />
        </div>
        <p className="status" style={{ marginTop: "0.5rem" }}>
          Stroke corrente: {currentIndex + 1}/{strokes.length || 1}
        </p>
      </div>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  flex: 1,
  padding: "0.6rem",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "transparent",
  color: "#f4f1ec",
  cursor: "pointer"
};

