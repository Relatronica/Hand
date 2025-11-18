"use client";

import { useRef, useState, useEffect } from "react";
import { useStrokeStore, selectStrokes } from "@/lib/stroke/store";
import type { StrokePath, StrokePoint } from "@/lib/stroke/types";

const CANVAS_BG = "#050505";
const palette = ["#f4f1ec", "#f58a07", "#f14668", "#7dd3fc", "#34d399"];

interface ReactionDrawerProps {
  postId: string;
  onClose: () => void;
  onSend: (strokes: StrokePath[]) => void;
}

export function ReactionDrawer({ postId, onClose, onSend }: ReactionDrawerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useStrokeStore(selectStrokes);
  const activeStroke = useStrokeStore((state) => state.activeStroke);
  const tool = useStrokeStore((state) => state.tool);
  const color = useStrokeStore((state) => state.color);
  const width = useStrokeStore((state) => state.width);
  const setColor = useStrokeStore((state) => state.setColor);
  const setWidth = useStrokeStore((state) => state.setWidth);
  const startStroke = useStrokeStore((state) => state.startStroke);
  const appendPoint = useStrokeStore((state) => state.appendPoint);
  const endStroke = useStrokeStore((state) => state.endStroke);
  const resetSession = useStrokeStore((state) => state.resetSession);

  useEffect(() => {
    resetSession();
    return () => {
      resetSession();
    };
  }, [resetSession]);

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
    redrawCanvas(ctx, [...strokes, ...(activeStroke ? [activeStroke] : [])]);
  }, [strokes, activeStroke]);

  const handlePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const point: StrokePoint = {
      x: ((event.clientX - rect.left) / rect.width) * (canvas.width / dpr),
      y: ((event.clientY - rect.top) / rect.height) * (canvas.height / dpr),
      pressure: event.pressure || 0.5,
      t: performance.now()
    };

    if (event.type === "pointerdown") {
      canvas.setPointerCapture(event.pointerId);
      startStroke(point);
    } else if (event.type === "pointermove" && activeStroke && event.buttons === 1) {
      appendPoint(point);
    } else if (event.type === "pointerup" || event.type === "pointercancel") {
      canvas.releasePointerCapture(event.pointerId);
      if (activeStroke) {
        endStroke();
      }
    }
  };

  const handleSend = () => {
    if (!strokes.length) return;
    onSend(strokes);
    resetSession();
    onClose();
  };

  const handleReset = () => {
    resetSession();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(8px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem"
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 500,
          width: "100%",
          padding: "1.5rem"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ marginBottom: "1rem" }}>
          <h3 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Disegna reazione</h3>
          <p className="status" style={{ margin: 0, fontSize: "0.85rem" }}>
            Crea una reazione disegnata per questo post
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.75rem", flexWrap: "wrap" }}>
          {palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                border:
                  color === swatch
                    ? "2px solid rgba(244,241,236,0.9)"
                    : "2px solid rgba(255,255,255,0.08)",
                background: swatch,
                cursor: "pointer"
              }}
            />
          ))}
          <div style={{ flex: 1, marginLeft: "0.4rem", minWidth: 100 }}>
            <input
              type="range"
              min={1}
              max={6}
              step={0.2}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>
        </div>

        <div
          style={{
            borderRadius: "16px",
            border: "1px solid rgba(255,255,255,0.08)",
            overflow: "hidden",
            background: CANVAS_BG,
            marginBottom: "1rem"
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: 200,
              display: "block",
              cursor: "crosshair"
            }}
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
            onPointerUp={handlePointer}
            onPointerCancel={handlePointer}
          />
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: "0.75rem",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "transparent",
              color: "#f4f1ec",
              cursor: "pointer"
            }}
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "0.75rem 1rem",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "transparent",
              color: "#f4f1ec",
              cursor: "pointer"
            }}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!strokes.length}
            style={{
              flex: 1,
              padding: "0.75rem",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: strokes.length
                ? "rgba(244,241,236,0.12)"
                : "rgba(255,255,255,0.02)",
              color: "#f4f1ec",
              cursor: strokes.length ? "pointer" : "not-allowed",
              fontWeight: 600
            }}
          >
            Invia reazione
          </button>
        </div>
      </div>
    </div>
  );
}

function redrawCanvas(ctx: CanvasRenderingContext2D, strokes: StrokePath[]) {
  ctx.save();
  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(0, 0, ctx.canvas.width / (window.devicePixelRatio || 1), ctx.canvas.height / (window.devicePixelRatio || 1));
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

