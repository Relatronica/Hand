"use client";

import { useCallback } from "react";
import { CanvasStage } from "./CanvasStage";
import { useStrokeStore } from "@/lib/stroke/store";
import type { ToolType } from "@/lib/stroke/types";

const tools: { id: ToolType; label: string }[] = [
  { id: "pen", label: "Penna" },
  { id: "marker", label: "Marker" },
  { id: "pencil", label: "Matita" }
];

const palette = ["#f4f1ec", "#f58a07", "#f14668", "#7dd3fc", "#a8ee90"];

export function StudioBox() {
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
    <div className="card" style={{ padding: "1rem" }}>
      <div style={{ marginBottom: "0.75rem" }}>
        <h3 style={{ marginBottom: "0.75rem", marginTop: 0, fontSize: "1rem" }}>Studio</h3>
        
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.6rem", flexWrap: "wrap" }}>
          {tools.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTool(item.id)}
              style={{
              padding: "0.35rem 0.6rem",
              borderRadius: "8px",
              border:
                tool === item.id
                  ? "1px solid rgba(244,241,236,0.8)"
                  : "1px solid rgba(255,255,255,0.08)",
              background:
                tool === item.id
                  ? "rgba(244,241,236,0.08)"
                  : "rgba(255,255,255,0.02)",
              color: "#f4f1ec",
              fontSize: "0.75rem",
              cursor: "pointer"
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", marginBottom: "0.6rem" }}>
          {palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              aria-label={`Color ${swatch}`}
              style={{
                width: 26,
                height: 26,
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
          <div style={{ flex: 1, marginLeft: "0.4rem" }}>
            <p className="status" style={{ margin: "0 0 0.15rem", fontSize: "0.65rem" }}>
              {width.toFixed(1)}px
            </p>
            <input
              type="range"
              min={0.8}
              max={8}
              step={0.2}
              value={width}
              onChange={handleWidth}
              style={{ width: "100%" }}
            />
          </div>
        </div>
      </div>

      <CanvasStage />

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
        <button
          type="button"
          onClick={resetSession}
          style={{
            flex: 1,
            padding: "0.5rem",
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
  );
}

