"use client";

import { signalMetrics } from "@/lib/content";

export function SignalTicker() {
  return (
    <div className="card">
      <p className="status">Segnali di autenticità</p>
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap"
        }}
      >
        {signalMetrics.map((metric) => (
          <div
            key={metric.label}
            style={{
              flex: "1 1 120px",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "14px",
              padding: "0.6rem 0.9rem"
            }}
          >
            <p className="status" style={{ marginBottom: "0.2rem" }}>
              {metric.label}
            </p>
            <p style={{ margin: 0, fontSize: "1.3rem" }}>{metric.value}</p>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", opacity: 0.7 }}>
              {metric.hint}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

