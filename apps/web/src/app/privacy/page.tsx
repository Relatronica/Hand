import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteHeader";
import { PrivacyCenterDashboard } from "@/components/privacy/PrivacyCenterDashboard";

export const metadata: Metadata = {
  title: "Privacy · Lineografo",
  description:
    "Esporta i tuoi dati, gestisci i consensi biometrici e apri richieste GDPR dal Privacy Center di Lineografo."
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
        <Chip label="Privacy & GDPR" color="primary" variant="outlined" />
        <Typography variant="h3" sx={{ mt: 2, mb: 2 }}>
          I tuoi dati, sotto il tuo controllo
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 720, mb: 4 }}>
          Trattiamo stroke, pressione e watermark come dati sensibili. Qui puoi scaricare le tue
          informazioni, gestire i consensi e aprire richieste in autonomia.
        </Typography>
        <PrivacyCenterDashboard />
      </Container>
      <SiteFooter />
    </>
  );
}
