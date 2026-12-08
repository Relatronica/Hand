"use client";

import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import { drawStroke, type RenderPoint } from "@/lib/stroke/renderer";
import { resolveAvatarStrokes } from "@/lib/user/avatars";
import type { StrokePayload } from "@/lib/stroke/types";

const CANVAS_BG = "#fbf8f3";

interface UserAvatarProps {
  /** Id del preset oppure "custom". */
  avatar?: string;
  /** Tratti disegnati a mano (quando avatar === "custom"). */
  avatarStrokes?: StrokePayload[];
  /** Iniziali mostrate se non c'è nulla da disegnare. */
  fallback?: string;
  size?: number;
}

/**
 * Avatar circolare che disegna i tratti dell'avatar (preset o disegnato a mano).
 * Se non ci sono tratti mostra le iniziali come fallback.
 */
export function UserAvatar({ avatar, avatarStrokes, fallback, size = 40 }: UserAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = resolveAvatarStrokes(avatar, avatarStrokes);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !strokes?.length) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // Ritaglio circolare + sfondo carta.
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, size, size);

    // Normalizza il bounding box dei tratti dentro il cerchio.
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

    const pad = size * 0.15;
    const avail = size - pad * 2;
    const scale = Math.min(avail / Math.max(maxX - minX, 1), avail / Math.max(maxY - minY, 1));
    const offsetX = size / 2 - ((minX + maxX) / 2) * scale;
    const offsetY = size / 2 - ((minY + maxY) / 2) * scale;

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
  }, [strokes, size]);

  const circleSx = {
    width: size,
    height: size,
    flexShrink: 0,
    borderRadius: "50%",
    border: "1px solid",
    borderColor: "divider",
    bgcolor: CANVAS_BG
  };

  if (!strokes?.length) {
    return (
      <Box
        sx={{
          ...circleSx,
          display: "grid",
          placeItems: "center",
          fontSize: size * 0.4,
          fontWeight: 600,
          color: "text.primary",
          lineHeight: 1
        }}
      >
        {fallback ?? ""}
      </Box>
    );
  }

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      aria-hidden
      sx={{ ...circleSx, display: "block" }}
    />
  );
}

function toRenderPoints(stroke: StrokePayload): RenderPoint[] {
  return stroke.points.map(([x, y, pressure, t]) => ({ x, y, pressure, t }));
}
