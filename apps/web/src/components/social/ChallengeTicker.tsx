"use client";

import { challengeCurrent } from "@/lib/content";

export function ChallengeTicker() {
  return (
    <div className="card" style={{ borderRadius: 24 }}>
      <p className="status">Challenge corrente</p>
      <h3 style={{ marginBottom: "0.3rem" }}>{challengeCurrent.title}</h3>
      <p style={{ margin: 0, opacity: 0.85 }}>{challengeCurrent.description}</p>
      <div
        style={{
          marginTop: "1rem",
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap"
        }}
      >
        <Step label="Tempo residuo" value={challengeCurrent.timeLeft} />
        <Step label="Ricompensa" value={challengeCurrent.reward} />
      </div>
      <button
        type="button"
        style={{
          marginTop: "1.2rem",
          padding: "0.75rem 1.2rem",
          borderRadius: "14px",
          border: "1px solid rgba(255,255,255,0.12)",
          background: "rgba(241,70,104,0.08)",
          color: "#f4f1ec",
          cursor: "pointer"
        }}
      >
        Unisciti alla room
      </button>
    </div>
  );
}

function Step({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        flex: "1 1 180px",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        padding: "0.75rem 1rem"
      }}
    >
      <p className="status" style={{ marginBottom: "0.2rem" }}>
        {label}
      </p>
      <p style={{ margin: 0 }}>{value}</p>
    </div>
  );
}

