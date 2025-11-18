"use client";

import { useEffect, useRef } from "react";
import type { StrokePayload } from "@/lib/stroke/types";

interface StrokePreviewProps {
  strokes: StrokePayload[];
  width?: number;
  height?: number;
  onClick?: () => void;
}

const CANVAS_BG = "#050505";

export function StrokePreview({ strokes, width = 120, height = 80, onClick }: StrokePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !strokes.length) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, width, height);

    // Normalize coordinates to fit preview size
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    strokes.forEach((stroke) => {
      stroke.points.forEach(([x, y]) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      });
    });

    const scaleX = (width - 8) / Math.max(maxX - minX, 1);
    const scaleY = (height - 8) / Math.max(maxY - minY, 1);
    const scale = Math.min(scaleX, scaleY, 1);
    const offsetX = (width - (maxX - minX) * scale) / 2 - minX * scale;
    const offsetY = (height - (maxY - minY) * scale) / 2 - minY * scale;

    strokes.forEach((stroke) => {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width * scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();

      stroke.points.forEach(([x, y], index) => {
        const px = x * scale + offsetX;
        const py = y * scale + offsetY;
        if (index === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      });
      ctx.stroke();
    });
  }, [strokes, width, height]);

  if (!strokes.length) return null;

  return (
    <canvas
      ref={canvasRef}
      onClick={onClick}
      style={{
        width,
        height,
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.08)",
        background: CANVAS_BG,
        cursor: onClick ? "pointer" : "default",
        transition: "transform 0.2s, opacity 0.2s"
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = "scale(1.02)";
          e.currentTarget.style.opacity = "0.9";
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.opacity = "1";
        }
      }}
    />
  );
}

