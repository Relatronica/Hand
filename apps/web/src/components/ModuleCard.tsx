"use client";

import type { StudioModule } from "@/lib/types";

const statusColors: Record<string, string> = {
  default: "rgba(255,255,255,0.16)"
};

export function ModuleCard({ module }: { module: StudioModule }) {
  return (
    <article className="card">
      <header style={{ display: "flex", justifyContent: "space-between" }}>
        <span className="pill" style={{ borderColor: statusColors.default }}>
          {module.label}
        </span>
      </header>
      <p>{module.summary}</p>
      <ul style={{ paddingLeft: "1.2rem", margin: 0 }}>
        {module.focus.map((item) => (
          <li key={item} style={{ marginBottom: "0.25rem" }}>
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

