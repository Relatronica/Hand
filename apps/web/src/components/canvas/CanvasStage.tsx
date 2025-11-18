"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  selectActiveStroke,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";
import type { StrokePath, StrokePoint } from "@/lib/stroke/types";
import { loadLocalSession, saveLocalSession } from "@/lib/stroke/persistence";

const CANVAS_BG = "#050505";

export function CanvasStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useStrokeStore(selectStrokes);
  const activeStroke = useStrokeStore(selectActiveStroke);
  const startStroke = useStrokeStore((state) => state.startStroke);
  const appendPoint = useStrokeStore((state) => state.appendPoint);
  const endStroke = useStrokeStore((state) => state.endStroke);
  const hydrate = useStrokeStore((state) => state.hydrate);
  const color = useStrokeStore((state) => state.color);
  const width = useStrokeStore((state) => state.width);
  const [isLoaded, setIsLoaded] = useState(false);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    redrawCanvas(ctx, strokes);
  }, [strokes]);

  useEffect(() => {
    hydrate(loadLocalSession());
    setIsLoaded(true);
  }, [hydrate]);

  useEffect(() => {
    if (!isLoaded) return;
    saveLocalSession(strokes);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    redrawCanvas(ctx, strokes);
  }, [isLoaded, strokes]);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [resizeCanvas]);

  const handlePointer = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const point: StrokePoint = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        pressure: event.pressure || 0.5,
        t: performance.now()
      };

      if (event.type === "pointerdown") {
        canvas.setPointerCapture(event.pointerId);
        startStroke(point);
        drawPoint(canvas, point, color, width);
      }
      if (event.type === "pointermove" && event.buttons === 1) {
        appendPoint(point);
        drawSegment(canvas, point, color, width);
      }
      if (event.type === "pointerup" || event.type === "pointercancel") {
        canvas.releasePointerCapture(event.pointerId);
        endStroke();
      }
    },
    [appendPoint, color, endStroke, startStroke, width]
  );

  return (
    <div
      style={{
        borderRadius: "16px",
        border: "1px solid rgba(255,255,255,0.08)",
        overflow: "hidden",
        position: "relative",
        background: CANVAS_BG
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: 280, display: "block" }}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handlePointer}
        onPointerCancel={handlePointer}
      />
      {activeStroke && (
        <div
          style={{
            position: "absolute",
            top: 12,
            right: 16,
            fontSize: "0.75rem",
            opacity: 0.7,
            padding: "0.3rem 0.6rem",
            borderRadius: "8px",
            background: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(4px)"
          }}
        >
          Registrazione...
        </div>
      )}
    </div>
  );
}

function redrawCanvas(ctx: CanvasRenderingContext2D, strokes: StrokePath[]) {
  ctx.save();
  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  strokes.forEach((stroke) => {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    stroke.points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();
  });
}

function drawPoint(
  canvas: HTMLCanvasElement,
  point: StrokePoint,
  color: string,
  width: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, width / 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawSegment(
  canvas: HTMLCanvasElement,
  point: StrokePoint,
  color: string,
  width: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const stroke = useStrokeStore.getState().activeStroke;
  if (!stroke) return;
  const prev = stroke.points[stroke.points.length - 2];
  if (!prev) return;
  ctx.beginPath();
  ctx.moveTo(prev.x, prev.y);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
}

