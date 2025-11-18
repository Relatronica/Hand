"use client";

import { useRef, useState } from "react";

interface Stroke {
  path: { x: number; y: number }[];
  color: string;
}

const palette = ["#f4f1ec", "#f58a07", "#f14668"];

export function ReactionPad() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState(palette[0]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [current, setCurrent] = useState<Stroke | null>(null);
  const [status, setStatus] = useState<"idle" | "drawing" | "signed">("idle");

  const handlePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    if (event.type === "pointerdown") {
      canvas.setPointerCapture(event.pointerId);
      const stroke = { path: [point], color };
      setCurrent(stroke);
      setStatus("drawing");
      drawPoint(canvas, point, color);
    }
    if (event.type === "pointermove" && current && event.buttons === 1) {
      current.path.push(point);
      drawSegment(canvas, current.path[current.path.length - 2], point, color);
    }
    if (event.type === "pointerup" || event.type === "pointercancel") {
      canvas.releasePointerCapture(event.pointerId);
      if (current) {
        setStrokes((prev) => [...prev, current]);
        setCurrent(null);
        setStatus("idle");
      }
    }
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokes([]);
    setStatus("idle");
  };

  const handleSign = () => {
    if (!strokes.length) return;
    setStatus("signed");
  };

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h3 style={{ marginBottom: 0 }}>ReactionPad</h3>
          <p className="status">Note scritte a mano · mock locale</p>
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          {palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                border:
                  color === swatch
                    ? "2px solid rgba(244,241,236,0.9)"
                    : "1px solid rgba(255,255,255,0.08)",
                background: swatch,
                cursor: "pointer"
              }}
            />
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={360}
        height={160}
        style={{
          width: "100%",
          height: 160,
          borderRadius: 18,
          border: "1px solid rgba(255,255,255,0.08)",
          marginTop: "1rem",
          background: "rgba(255,255,255,0.02)"
        }}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handlePointer}
        onPointerCancel={handlePointer}
      />

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
        <button type="button" onClick={handleReset} style={buttonStyle}>
          Reset
        </button>
        <button
          type="button"
          onClick={handleSign}
          style={buttonStyle}
          disabled={!strokes.length}
        >
          Firma & invia
        </button>
      </div>

      {status === "signed" && (
        <p style={{ marginTop: "0.8rem", color: "#7dd3fc" }}>
          Firma mock completata. Pronto per allegare al commento.
        </p>
      )}
    </div>
  );
}

function drawPoint(canvas: HTMLCanvasElement, point: { x: number; y: number }, color: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSegment(
  canvas: HTMLCanvasElement,
  from: { x: number; y: number },
  to: { x: number; y: number },
  color: string
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

const buttonStyle: React.CSSProperties = {
  flex: 1,
  padding: "0.65rem",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "transparent",
  color: "#f4f1ec",
  cursor: "pointer"
};

