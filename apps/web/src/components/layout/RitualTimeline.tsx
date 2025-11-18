"use client";

import { ritualSteps } from "@/lib/content";

export function RitualTimeline() {
  return (
    <section className="timeline">
      {ritualSteps.map((step, index) => (
        <div className="timeline-step" key={step.title}>
          <p className="status">Step {index + 1}</p>
          <h3 style={{ marginBottom: "0.4rem" }}>{step.title}</h3>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>{step.description}</p>
        </div>
      ))}
    </section>
  );
}

