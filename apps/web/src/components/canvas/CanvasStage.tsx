"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import {
  selectActiveStroke,
  selectStrokes,
  useStrokeStore
} from "@/lib/stroke/store";
import type { StrokePath, StrokePoint } from "@/lib/stroke/types";
import { drawActiveSegment, drawStroke } from "@/lib/stroke/renderer";
import { StrokeLimitHud } from "./StrokeLimitHud";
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
  const tool = useStrokeStore((state) => state.tool);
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
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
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
        drawActiveSegment(ctx, [point], { color, width, tool });
      }
      if (event.type === "pointermove" && event.buttons === 1) {
        appendPoint(point);
        const stroke = useStrokeStore.getState().activeStroke;
        if (stroke) {
          drawActiveSegment(ctx, stroke.points, {
            color: stroke.color,
            width: stroke.width,
            tool: stroke.tool
          });
        }
      }
      if (event.type === "pointerup" || event.type === "pointercancel") {
        canvas.releasePointerCapture(event.pointerId);
        endStroke();
      }
    },
    [appendPoint, color, endStroke, startStroke, tool, width]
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
      <Stack
        direction="column"
        spacing={1}
        sx={{
          position: "absolute",
          top: 14,
          left: 16,
          alignItems: "flex-start",
          pointerEvents: "none"
        }}
      >
        <StrokeLimitHud />
        {activeStroke && (
          <Box
            sx={{
              fontSize: "0.72rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              px: 1,
              py: 0.4,
              borderRadius: 999,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "rgba(251,248,243,0.86)",
              backdropFilter: "blur(10px)"
            }}
          >
            Registrazione…
          </Box>
        )}
      </Stack>
    </Box>
  );
}

function redrawCanvas(ctx: CanvasRenderingContext2D, strokes: StrokePath[]) {
  ctx.save();
  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  strokes.forEach((stroke) => {
    drawStroke(ctx, stroke.points, {
      color: stroke.color,
      width: stroke.width,
      tool: stroke.tool
    });
  });
}
