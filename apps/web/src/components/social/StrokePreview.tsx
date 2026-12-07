"use client";

import { useCallback, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import { drawStroke, type RenderPoint } from "@/lib/stroke/renderer";
import type { StrokePayload } from "@/lib/stroke/types";

interface StrokePreviewProps {
  strokes: StrokePayload[];
  /** Numero di pixel oppure stringa CSS (es. "100%") per adattarsi al contenitore. */
  width?: number | string;
  height?: number;
  onClick?: () => void;
}

const CANVAS_BG = "#fbf8f3";

export function StrokePreview({ strokes, width = 120, height = 80, onClick }: StrokePreviewProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const render = useCallback(
    (renderWidth: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !strokes.length || renderWidth <= 0) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(renderWidth * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // setTransform (non scale) per evitare trasformazioni cumulative a ogni render
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = CANVAS_BG;
      ctx.fillRect(0, 0, renderWidth, height);

      // Normalizza le coordinate per riempire l'anteprima
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      strokes.forEach((stroke) => {
        stroke.points.forEach(([x, y]) => {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        });
      });

      const scaleX = (renderWidth - 8) / Math.max(maxX - minX, 1);
      const scaleY = (height - 8) / Math.max(maxY - minY, 1);
      const scale = Math.min(scaleX, scaleY, 1);
      const offsetX = (renderWidth - (maxX - minX) * scale) / 2 - minX * scale;
      const offsetY = (height - (maxY - minY) * scale) / 2 - minY * scale;

      // Disegna in coordinate originali e lascia che la trasformazione del canvas applichi scala/offset
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      strokes.forEach((stroke) => {
        drawStroke(ctx, toRenderPoints(stroke), {
          color: stroke.color,
          width: stroke.width,
          tool: stroke.tool
        });
      });
      ctx.restore();
    },
    [strokes, height]
  );

  useEffect(() => {
    if (typeof width === "number") {
      render(width);
      return;
    }
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const update = () => render(wrapper.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [width, render]);

  if (!strokes.length) return null;

  const canvas = (
    <Box
      component="canvas"
      ref={canvasRef}
      onClick={onClick}
      sx={{
        width,
        height,
        display: "block",
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: CANVAS_BG,
        cursor: onClick ? "pointer" : "default",
        transition: "transform .2s ease, opacity .2s ease",
        ...(onClick && {
          "&:hover": { transform: "scale(1.02)", opacity: 0.9 }
        })
      }}
    />
  );

  if (typeof width === "number") return canvas;

  return (
    <Box ref={wrapperRef} sx={{ width: "100%" }}>
      {canvas}
    </Box>
  );
}

function toRenderPoints(stroke: StrokePayload): RenderPoint[] {
  return stroke.points.map(([x, y, pressure, t]) => ({ x, y, pressure, t }));
}
