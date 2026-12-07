"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import DownloadIcon from "@mui/icons-material/Download";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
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
    window.location.href = `mailto:${PRIVACY_EMAIL}?subject=Richiesta%20GDPR%20Lineografo`;
  };

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }
        }}
      >
        <StatCard label="Sessioni locali" value={`${strokeCount}`} description="Stroke salvati sul device" />
        <StatCard
          label="Consenso biometrico"
          value={consents.biometricProcessing.granted ? "Attivo" : "Revocato"}
          description={
            consents.biometricProcessing.grantedAt
              ? `Dato il ${new Date(consents.biometricProcessing.grantedAt).toLocaleDateString()}`
              : "Richiesto per firmare i contenuti"
          }
        />
        <StatCard
          label="Consenso dati per ricerca"
          value={consents.mlResearch.granted ? "Attivo" : "Disattivato"}
          description={
            consents.mlResearch.grantedAt
              ? `Dato il ${new Date(consents.mlResearch.grantedAt).toLocaleDateString()}`
              : "Opzionale, revocabile in ogni momento"
          }
        />
        <StatCard
          label="Richieste GDPR"
          value={PRIVACY_EMAIL}
          description="Invia email dedicata per accesso/cancellazione"
        />
      </Box>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Esporta i tuoi dati
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            Ottieni un pacchetto JSON con profilo, consensi e un estratto dei tuoi stroke locali. Il
            download resta disponibile solo sul tuo dispositivo.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={handleExport}
            disabled={exporting}
            startIcon={<DownloadIcon />}
            sx={{ mt: 2 }}
          >
            {exporting ? "Preparazione..." : "Scarica esportazione JSON"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Gestisci consensi
          </Typography>
          <Stack spacing={2}>
            <ToggleRow
              title="Trattamento dati biometrici"
              description="Necessario per firmare i contenuti con stroke, pressione e watermark."
              checked={consents.biometricProcessing.granted}
              onChange={(checked) => handleConsentToggle("biometricProcessing", checked)}
            />
            <ToggleRow
              title="Uso pseudonimizzato dei dati per la ricerca"
              description="Contribuisce a migliorare i controlli di autenticità del gesto; puoi disattivarlo."
              checked={consents.mlResearch.granted}
              onChange={(checked) => handleConsentToggle("mlResearch", checked)}
            />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Richieste GDPR
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 620 }}>
            Per esercitare i diritti di accesso, cancellazione, portabilità o limitazione scrivi a{" "}
            <Box component="a" href={`mailto:${PRIVACY_EMAIL}`} sx={{ color: "primary.main", fontWeight: 600 }}>
              {PRIVACY_EMAIL}
            </Box>
            . Riceverai conferma e risposta entro 30 giorni, come previsto dal GDPR.
          </Typography>
          <Stack component="ul" spacing={0.75} sx={{ mt: 2, mb: 2, pl: 2.5 }}>
            <Typography component="li" variant="body2" color="text.secondary">
              Indica l&apos;email usata su Lineografo o allega uno screenshot del profilo per identificarci.
            </Typography>
            <Typography component="li" variant="body2" color="text.secondary">
              Specifica che tipo di richiesta stai facendo (accesso, cancellazione, ecc.).
            </Typography>
            <Typography component="li" variant="body2" color="text.secondary">
              Aggiungi eventuali dettagli utili (contenuti specifici, riferimento sessioni).
            </Typography>
          </Stack>
          <Button variant="outlined" onClick={handleEmailClick} startIcon={<MailOutlinedIcon />}>
            Apri email per richiesta GDPR
          </Button>
        </CardContent>
      </Card>
    </Stack>
  );
}

function StatCard({ label, value, description }: { label: string; value: string; description: string }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
        <Typography variant="overline" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h6" noWrap title={value}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 3,
        p: 2,
        alignItems: "center",
        justifyContent: "space-between"
      }}
    >
      <Box>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>
      <Switch checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </Stack>
  );
}
