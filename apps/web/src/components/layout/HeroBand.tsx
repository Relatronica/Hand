"use client";

import { useEffect, useState } from "react";
import { heroMantra } from "@/lib/content";

export function HeroBand() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % heroMantra.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="hero-band">
      <p className="pill">Manifesto vivo</p>
      <h1 style={{ fontSize: "2.75rem", marginBottom: "0.5rem" }}>
        Studio umano, memoria persistente.
      </h1>
      <p style={{ maxWidth: 600 }}>
        Disegna, ascolta, sigilla. Questo laboratorio tiene traccia di ogni gesto e lo
        prepara per la condivisione certificata.
      </p>
      <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <AmbientBadge label="Manifesto" value={heroMantra[index]} />
        <AmbientBadge label="Modalità" value="Studio immersivo" />
        <AmbientBadge label="Protocollo" value="Stroke + Digest + WebAuthn" />
      </div>
    </section>
  );
}

function AmbientBadge({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        borderRadius: "16px",
        border: "1px solid rgba(255,255,255,0.08)",
        padding: "0.75rem 1rem",
        minWidth: 220
      }}
    >
      <p className="status" style={{ marginBottom: "0.35rem" }}>
        {label}
      </p>
      <p style={{ margin: 0 }}>{value}</p>
    </div>
  );
}

