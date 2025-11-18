"use client";

import { profileHighlights } from "@/lib/content";

export function ProfilePreview() {
  return (
    <div className="card" style={{ borderRadius: 26 }}>
      <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: "0.9rem" }}>
          <Avatar label="MR" />
          <div>
            <h3 style={{ margin: 0 }}>{profileHighlights.name}</h3>
            <p className="status" style={{ margin: 0 }}>
              {profileHighlights.role}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          {profileHighlights.badges.map((badge) => (
            <span key={badge} className="pill">
              {badge}
            </span>
          ))}
        </div>
      </div>

      <p style={{ marginTop: "1rem", opacity: 0.85 }}>{profileHighlights.bio}</p>

      <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(110px,1fr))" }}>
        {profileHighlights.stats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>

      <div style={{ marginTop: "1rem" }}>
        <p className="status" style={{ marginBottom: "0.4rem" }}>
          Strumenti preferiti
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {profileHighlights.tools.map((tool) => (
            <span
              key={tool}
              style={{
                padding: "0.35rem 0.7rem",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.08)",
                fontSize: "0.85rem"
              }}
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        padding: "0.8rem"
      }}
    >
      <p className="status" style={{ marginBottom: "0.2rem" }}>
        {label}
      </p>
      <p style={{ margin: 0, fontSize: "1.4rem" }}>{value}</p>
    </div>
  );
}

function Avatar({ label }: { label: string }) {
  return (
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.12)",
        display: "grid",
        placeItems: "center",
        fontWeight: 600,
        fontSize: "1.3rem"
      }}
    >
      {label}
    </div>
  );
}

