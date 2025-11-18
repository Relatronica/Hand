"use client";

import type { Milestone } from "@/lib/types";

const statusLabel: Record<Milestone["status"], string> = {
  "in-progress": "In corso",
  planned: "In coda",
  done: "Completato"
};

export function MilestoneList({ items }: { items: Milestone[] }) {
  return (
    <div className="grid">
      {items.map((milestone) => (
        <article className="card" key={milestone.id}>
          <header style={{ display: "flex", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>{milestone.title}</h3>
            <span className="status">{statusLabel[milestone.status]}</span>
          </header>
          <p>{milestone.description}</p>
          <ul style={{ paddingLeft: "1.2rem", margin: 0 }}>
            {milestone.tasks.map((task) => (
              <li key={task} style={{ marginBottom: "0.2rem" }}>
                {task}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

