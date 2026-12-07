import type { Metadata } from "next";
import Link from "next/link";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteHeader";
import { RitualTimeline } from "@/components/layout/RitualTimeline";

export const metadata: Metadata = {
  title: "Come funziona · Lineografo",
  description:
    "Dal gesto al contenuto verificabile: cosa viene registrato e come chiunque può controllare che la mano ci sia stata."
};

const recorded = [
  "Identificativi di sessione, autore e dispositivo.",
  "strokeHash (SHA-256 dei buffer) e rasterHash dell'anteprima.",
  "Statistiche del gesto: durata, velocità media, pause, pressione."
];

const verifiable = [
  "Si disegna solo dentro il canvas: non esiste un percorso di upload.",
  "I dati del gesto vengono validati prima che il contenuto sia pubblicato.",
  "La firma lega il contenuto a utente, dispositivo e tempo.",
  "Chiunque può rigiocare il tratto e vedere come è stato prodotto."
];

function BulletList({ items }: { items: string[] }) {
  return (
    <Box
      component="ul"
      sx={{ pl: 0, m: 0, mt: 1, listStyle: "none", display: "flex", flexDirection: "column", gap: 1.25 }}
    >
      {items.map((item) => (
        <Box key={item} component="li" sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
          <CheckCircleOutlinedIcon color="secondary" fontSize="small" sx={{ mt: 0.25 }} />
          <Typography variant="body2" color="text.secondary">
            {item}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default function ComeFunzionaPage() {
  return (
    <>
      <SiteHeader />
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Chip label="Come funziona" color="primary" variant="outlined" />
        <Typography variant="h3" sx={{ mt: 2, mb: 2 }}>
          Dal gesto al contenuto verificabile
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 720 }}>
          Non pubblichi un file: completi una sessione di lavoro registrata nel canvas. Il gesto si
          trasforma in un contenuto firmato e controllabile, senza scorciatoie.
        </Typography>

        <Box sx={{ mt: 4 }}>
          <RitualTimeline />
        </Box>

        <Box
          sx={{
            mt: 6,
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }
          }}
        >
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Cosa viene registrato
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ogni sessione porta con sé le prove del gesto, usate per validare e rigiocare il tratto.
              </Typography>
              <BulletList items={recorded} />
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Come si verifica
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Le regole non sono dichiarazioni di intenti: sono controlli tecnici su ogni contenuto.
              </Typography>
              <BulletList items={verifiable} />
            </CardContent>
          </Card>
        </Box>

        <Box
          sx={{
            mt: 6,
            borderRadius: 5,
            border: "1px solid",
            borderColor: "divider",
            textAlign: "center",
            px: { xs: 3, md: 6 },
            py: { xs: 4, md: 6 },
            background:
              "linear-gradient(120deg, rgba(184,92,56,0.12), rgba(47,111,124,0.10)), #fbf8f3"
          }}
        >
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Provalo tu stesso
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 520, mx: "auto", mb: 3 }}>
            Entra in Lineografo, disegna, poi firma e condividi. La prova non si argomenta: si mostra.
          </Typography>
          <Button component={Link} href="/" variant="contained" size="large">
            Inizia a disegnare
          </Button>
        </Box>

        <SiteFooter />
      </Container>
    </>
  );
}
