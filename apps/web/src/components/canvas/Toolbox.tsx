"use client";

import { useCallback } from "react";
import { useStrokeStore } from "@/lib/stroke/store";
import type { ToolType } from "@/lib/stroke/types";

const tools: { id: ToolType; label: string }[] = [
  { id: "pen", label: "Penna" },
  { id: "marker", label: "Marker" },
  { id: "pencil", label: "Matita" }
];

const palette = ["#f4f1ec", "#f58a07", "#f14668", "#7dd3fc", "#a8ee90"];

export function Toolbox() {
  const tool = useStrokeStore((state) => state.tool);
  const color = useStrokeStore((state) => state.color);
  const width = useStrokeStore((state) => state.width);
  const setTool = useStrokeStore((state) => state.setTool);
  const setColor = useStrokeStore((state) => state.setColor);
  const setWidth = useStrokeStore((state) => state.setWidth);
  const resetSession = useStrokeStore((state) => state.resetSession);

  const handleWidth = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setWidth(Number(event.target.value));
    },
    [setWidth]
  );

  return (
    <div className="card">
      <h3>Strumenti</h3>
      <section style={{ marginBottom: "1rem" }}>
        <p className="status">Tool</p>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {tools.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTool(item.id)}
              style={{
                flex: 1,
                padding: "0.5rem 0.75rem",
                borderRadius: "12px",
                border:
                  tool === item.id
                    ? "1px solid rgba(244,241,236,0.8)"
                    : "1px solid rgba(255,255,255,0.08)",
                background:
                  tool === item.id
                    ? "rgba(244,241,236,0.08)"
                    : "rgba(255,255,255,0.02)",
                color: "#f4f1ec",
                fontSize: "0.85rem",
                cursor: "pointer"
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "1rem" }}>
        <p className="status">Colore</p>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              aria-label={`Color ${swatch}`}
              style={{
                width: 32,
                height: 32,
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
        </div>
      </section>

      <section style={{ marginBottom: "1rem" }}>
        <p className="status">Spessore {width.toFixed(1)} px</p>
        <input
          type="range"
          min={0.8}
          max={8}
          step={0.2}
          value={width}
          onChange={handleWidth}
          style={{ width: "100%" }}
        />
      </section>

      <button
        type="button"
        onClick={resetSession}
        style={{
          width: "100%",
          padding: "0.65rem",
          borderRadius: "12px",
          border: "1px solid rgba(255,255,255,0.12)",
          background: "transparent",
          color: "#f4f1ec",
          cursor: "pointer"
        }}
      >
        Reset sessione
      </button>
    </div>
  );
}

