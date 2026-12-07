"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import {
  selectActiveStroke,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";
import type { StrokePath, StrokePoint } from "@/lib/stroke/types";
import { loadLocalSession, saveLocalSession } from "@/lib/stroke/persistence";

const CANVAS_BG = "#fbf8f3";

export function CanvasStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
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
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // setTransform (non scale) per evitare trasformazioni cumulative a ogni resize
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    resizeCanvas();
    const observer = new ResizeObserver(() => resizeCanvas());
    observer.observe(wrapper);
    return () => observer.disconnect();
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
    <Box
      ref={wrapperRef}
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        bgcolor: CANVAS_BG
      }}
    >
      <Box
        component="canvas"
        ref={canvasRef}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handlePointer}
        onPointerCancel={handlePointer}
        sx={{ width: "100%", height: "100%", display: "block", touchAction: "none" }}
      />
      {activeStroke && (
        <Box
          sx={{
            position: "absolute",
            top: 14,
            left: 16,
            fontSize: "0.72rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            px: 1,
            py: 0.4,
            borderRadius: 999,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "rgba(251,248,243,0.86)",
            backdropFilter: "blur(10px)",
            pointerEvents: "none"
          }}
        >
          Registrazione…
        </Box>
      )}
    </Box>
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
