"use client";

const concepts = [
  {
    title: "Manifesto anti-AI",
    badge: "Speculative design",
    copy: "Ogni traccia nasce dal gesto umano. Nessun upload, nessuna importazione, soltanto segni raccolti in tempo reale direttamente sul canvas.",
    bullets: [
      "Ogni stroke è firmato localmente e serializzato",
      "I dati si dissolvono quando la stanza viene abbandonata",
      "Le sessioni non possono essere rigenerate da modelli"
    ]
  },
  {
    title: "Stanze effimere",
    badge: "Spazi privati",
    copy: "Le stanze sono micro laboratori temporanei: condividi il link, disegna, poi lascia che tutto evapori. Quando l'ultimo utente esce, resta solo un ricordo.",
    bullets: [
      "Colori personalizzati e icona disegnata a mano",
      "Partecipanti visibili solo mentre sono presenti",
      "Cleanup automatico dopo periodi di inattività"
    ]
  },
  {
    title: "Tool come rituale",
    badge: "Niente automazione",
    copy: "Hand non fornisce scorciatoie automatiche: nessun completamento, nessun filtro AI. Il tool è un pretesto per rallentare e dichiarare la paternità del segno.",
    bullets: [
      "Strumenti minimali: penna, marker, matita",
      "Timeline delle gesture visibile solo in stanza",
      "Reazioni disegnate, niente emoji generiche"
    ]
  }
];

export function ConceptBoard() {
  return (
    <section
      style={{
        display: "grid",
        gap: "1.25rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))"
      }}
    >
      {concepts.map((concept) => (
        <article
          key={concept.title}
          className="card"
          style={{
            borderRadius: 22,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(6,6,10,0.8)",
            display: "flex",
            flexDirection: "column",
            gap: "0.85rem"
          }}
        >
          <span
            className="pill"
            style={{ alignSelf: "flex-start", fontSize: "0.72rem", textTransform: "uppercase" }}
          >
            {concept.badge}
          </span>
          <h3 style={{ margin: 0 }}>{concept.title}</h3>
          <p style={{ margin: 0, opacity: 0.85 }}>{concept.copy}</p>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {concept.bullets.map((bullet) => (
              <li key={bullet} style={{ opacity: 0.85 }}>
                {bullet}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

