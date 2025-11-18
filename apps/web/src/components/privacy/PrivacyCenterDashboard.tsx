"use client";

import { useEffect, useState } from "react";
import { getUserProfile } from "@/lib/user/profile";
import {
  getConsentPreferences,
  updateConsentToggle,
  type ConsentPreferences
} from "@/lib/privacy/consent";
import { downloadPrivacyExport } from "@/lib/privacy/export";
import { loadLocalSession } from "@/lib/stroke/persistence";

const PRIVACY_EMAIL = "relatronica@gmail.com";

export function PrivacyCenterDashboard() {
  const [profile, setProfile] = useState(() => getUserProfile());
  const [consents, setConsents] = useState<ConsentPreferences>(() => getConsentPreferences());
  const [exporting, setExporting] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  useEffect(() => {
    const strokes = loadLocalSession();
    setStrokeCount(strokes.length);
  }, []);

  useEffect(() => {
    const onProfileUpdate = () => setProfile(getUserProfile());
    const onConsentUpdate = () => setConsents(getConsentPreferences());

    window.addEventListener("profileUpdated", onProfileUpdate);
    window.addEventListener("privacyPreferencesUpdated", onConsentUpdate);

    return () => {
      window.removeEventListener("profileUpdated", onProfileUpdate);
      window.removeEventListener("privacyPreferencesUpdated", onConsentUpdate);
    };
  }, []);

  const handleConsentToggle = (key: "biometricProcessing" | "mlResearch", checked: boolean) => {
    const updated = updateConsentToggle(key, checked);
    setConsents(updated);
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      await new Promise((resolve) => setTimeout(resolve, 600));
      downloadPrivacyExport();
    } finally {
      setExporting(false);
    }
  };

  const handleEmailClick = () => {
    window.location.href = `mailto:${PRIVACY_EMAIL}?subject=Richiesta%20GDPR%20Hand`;
  };

  return (
    <div style={{ padding: "2rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <header>
        <p style={{ opacity: 0.7, marginBottom: "0.5rem" }}>Privacy Center</p>
        <h1 style={{ margin: 0 }}>Controlla i tuoi dati</h1>
        <p style={{ maxWidth: 640, opacity: 0.8 }}>
          Scarica esportazioni, gestisci consensi biometrici e apri richieste GDPR direttamente da
          qui. Ogni azione viene registrata e notificata al team privacy.
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem"
        }}
      >
        <StatCard label="Sessioni locali" value={`${strokeCount}`} description="Stroke salvati sul device" />
        <StatCard
          label="Consenso biometrico"
          value={consents.biometricProcessing.granted ? "Attivo" : "Revocato"}
          description={
            consents.biometricProcessing.grantedAt
              ? `Dato il ${new Date(consents.biometricProcessing.grantedAt).toLocaleDateString()}`
              : "Richiesto per usare Hand"
          }
        />
        <StatCard
          label="Consenso ML"
          value={consents.mlResearch.granted ? "Attivo" : "Disattivato"}
          description={
            consents.mlResearch.grantedAt
              ? `Dato il ${new Date(consents.mlResearch.grantedAt).toLocaleDateString()}`
              : "Opzionale, revocabile in ogni momento"
          }
        />
        <StatCard
          label="Richieste GDPR"
          value="relatronica@gmail.com"
          description="Invia email dedicata per accesso/cancellazione"
        />
      </section>

      <section className="card" style={{ padding: "1.5rem", borderRadius: "16px" }}>
        <h2>Esporta i tuoi dati</h2>
        <p style={{ opacity: 0.8, maxWidth: 520 }}>
          Ottieni un pacchetto JSON con profilo, consensi e un estratto dei tuoi stroke locali. Il
          download resta disponibile solo sul tuo dispositivo.
        </p>
        <button
          onClick={handleExport}
          disabled={exporting}
          style={{
            marginTop: "1rem",
            padding: "0.85rem 1.5rem",
            borderRadius: "999px",
            background: exporting ? "rgba(255,255,255,0.1)" : "rgba(244,241,236,0.2)",
            border: "none",
            cursor: exporting ? "wait" : "pointer",
            color: "#0b0b0b",
            fontWeight: 600
          }}
        >
          {exporting ? "Preparazione..." : "Scarica esportazione JSON"}
        </button>
      </section>

      <section className="card" style={{ padding: "1.5rem", borderRadius: "16px" }}>
        <h2>Gestisci consensi</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <ToggleRow
            title="Trattamento dati biometrici"
            description="Necessario per firmare i contenuti con stroke, pressione e watermark."
            checked={consents.biometricProcessing.granted}
            onChange={(checked) => handleConsentToggle("biometricProcessing", checked)}
          />
          <ToggleRow
            title="Uso pseudonimizzato per ML anti-AI"
            description="Contribuisci ad allenare i classificatori texture; puoi disattivarlo."
            checked={consents.mlResearch.granted}
            onChange={(checked) => handleConsentToggle("mlResearch", checked)}
          />
        </div>
      </section>

      <section className="card" style={{ padding: "1.5rem", borderRadius: "16px" }}>
        <h2>Richieste GDPR</h2>
        <p style={{ opacity: 0.85, maxWidth: 560 }}>
          Per esercitare i diritti di accesso, cancellazione, portabilità o limitazione scrivi a{" "}
          <a href={`mailto:${PRIVACY_EMAIL}`} style={{ color: "#f4f1ec", fontWeight: 600 }}>
            {PRIVACY_EMAIL}
          </a>
          . Riceverai conferma e risposta entro 30 giorni, come previsto dal GDPR.
        </p>
        <ul style={{ margin: "1rem 0", paddingLeft: "1.25rem", opacity: 0.8, lineHeight: 1.6 }}>
          <li>Indica l’email usata su Hand o allega screenshot del profilo per identificarci.</li>
          <li>Specifica che tipo di richiesta stai facendo (accesso, cancellazione, ecc.).</li>
          <li>Aggiungi eventuali dettagli utili (post specifici, riferimento sessioni).</li>
        </ul>
        <button
          type="button"
          onClick={handleEmailClick}
          style={{
            padding: "0.75rem 1.5rem",
            borderRadius: "999px",
            border: "1px solid rgba(255,255,255,0.15)",
            background: "rgba(244,241,236,0.15)",
            color: "#0b0b0b",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          Apri email per richiesta GDPR
        </button>
      </section>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  description: string;
}

function StatCard({ label, value, description }: StatCardProps) {
  return (
    <div
      className="card"
      style={{
        padding: "1.25rem",
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem"
      }}
    >
      <span style={{ opacity: 0.7, fontSize: "0.85rem" }}>{label}</span>
      <strong style={{ fontSize: "1.5rem" }}>{value}</strong>
      <span style={{ opacity: 0.7, fontSize: "0.85rem" }}>{description}</span>
    </div>
  );
}

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <label
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1rem",
        alignItems: "center",
        border: "1px solid rgba(255,255,255,0.1)",
        padding: "1rem",
        borderRadius: "12px",
        cursor: "pointer"
      }}
    >
      <div>
        <strong>{title}</strong>
        <p style={{ opacity: 0.8, margin: 0 }}>{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: "1.5rem", height: "1.5rem" }}
      />
    </label>
  );
}


