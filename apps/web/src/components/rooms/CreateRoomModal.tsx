"use client";

import { useState, useRef, useEffect } from "react";
import { useStrokeStore, selectStrokes } from "@/lib/stroke/store";
import type { StrokePath } from "@/lib/stroke/types";
import { serializeStrokes } from "@/lib/stroke/serializer";

const colorPalette = [
  "#f14668", "#f58a07", "#7dd3fc", "#34d399", "#a8ee90",
  "#f6c76d", "#c084fc", "#fb7185", "#60a5fa", "#4ade80"
];

interface CreateRoomModalProps {
  onClose: () => void;
  onCreate: (room: { name: string; color: string; icon: unknown }) => void;
}

export function CreateRoomModal({ onClose, onCreate }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorPalette[0]);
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
    const point = {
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

  const handleCreate = () => {
    if (!name.trim()) return;
    
    const icon = strokes.length > 0 ? serializeStrokes(strokes) : undefined;
    onCreate({
      name: name.trim(),
      color: selectedColor,
      icon
    });
    resetSession();
  };

  const handleReset = () => {
    resetSession();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.95)",
        backdropFilter: "blur(12px)",
        zIndex: 3000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem"
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: 600,
          width: "100%",
          padding: "2rem"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Crea nuova stanza</h2>
          <p style={{ opacity: 0.8, margin: 0 }}>
            Scegli un nome, un colore e disegna un'icona
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreate();
          }}
        >
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="room-name"
              style={{
                display: "block",
                marginBottom: "0.5rem",
                fontSize: "0.9rem",
                opacity: 0.9
              }}
            >
              Nome stanza
            </label>
            <input
              id="room-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome della stanza"
              autoFocus
              minLength={2}
              maxLength={30}
              required
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.05)",
                color: "#f4f1ec",
                fontSize: "1rem"
              }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                fontSize: "0.9rem",
                opacity: 0.9
              }}
            >
              Colore
            </label>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {colorPalette.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setSelectedColor(col)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "8px",
                    border:
                      selectedColor === col
                        ? "2px solid rgba(244,241,236,0.9)"
                        : "2px solid rgba(255,255,255,0.08)",
                    background: col,
                    cursor: "pointer"
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                fontSize: "0.9rem",
                opacity: 0.9
              }}
            >
              Icona (opzionale)
            </label>
            <div
              style={{
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.08)",
                overflow: "hidden",
                background: "#050505"
              }}
            >
              <canvas
                ref={canvasRef}
                style={{
                  width: "100%",
                  height: 120,
                  display: "block",
                  cursor: "crosshair"
                }}
                onPointerDown={handlePointer}
                onPointerMove={handlePointer}
                onPointerUp={handlePointer}
                onPointerCancel={handlePointer}
              />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.3rem", alignItems: "center", flex: 1 }}>
                {["#f4f1ec", "#f58a07", "#f14668", "#7dd3fc"].map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setColor(swatch)}
                    style={{
                      width: 24,
                      height: 24,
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
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.2}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  style={{ flex: 1, marginLeft: "0.5rem" }}
                />
              </div>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  padding: "0.4rem 0.8rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "transparent",
                  color: "#f4f1ec",
                  fontSize: "0.8rem",
                  cursor: "pointer"
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: "transparent",
                color: "#f4f1ec",
                fontSize: "1rem",
                cursor: "pointer"
              }}
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: name.trim()
                  ? "rgba(244,241,236,0.12)"
                  : "rgba(255,255,255,0.02)",
                color: "#f4f1ec",
                fontSize: "1rem",
                cursor: name.trim() ? "pointer" : "not-allowed",
                fontWeight: 600
              }}
            >
              Crea stanza
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function redrawCanvas(ctx: CanvasRenderingContext2D, strokes: StrokePath[]) {
  ctx.save();
  ctx.fillStyle = "#050505";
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

