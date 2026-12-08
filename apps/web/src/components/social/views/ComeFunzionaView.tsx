"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { RitualTimeline } from "@/components/layout/RitualTimeline";

const recorded = [
  "Identificativi di sessione, autore e dispositivo.",
  "strokeHash (SHA-256 dei buffer) e rasterHash dell'anteprima.",
  "Statistiche del gesto: durata, velocità media, pause, pressione."
];

const verifiable = [
  "Si disegna solo dentro il canvas: non esiste un percorso di upload.",
  "I dati del gesto vengono validati prima che il contenuto sia pubblicato.",
  "La firma lega il contenuto a utente, dispositivo e tempo.",
  "Chiunque può riprodurre il tratto e vedere come è stato prodotto."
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

export function ComeFunzionaView({ onCompose }: { onCompose: () => void }) {
  return (
    <Stack spacing={3}>
      <Box>
        <Chip label="Come funziona" color="primary" variant="outlined" size="small" />
        <Typography variant="h4" sx={{ mt: 1.5, mb: 1 }}>
          Dal gesto al contenuto verificabile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Non pubblichi un file: completi una sessione di lavoro registrata nel canvas. Il gesto si
          trasforma in un contenuto firmato e controllabile, senza scorciatoie.
        </Typography>
      </Box>

      <RitualTimeline />

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }
        }}
      >
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Cosa viene registrato
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ogni sessione porta con sé le prove del gesto, usate per validare e riprodurre il tratto.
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
          borderRadius: 5,
          border: "1px solid",
          borderColor: "divider",
          textAlign: "center",
          px: { xs: 3, md: 6 },
          py: { xs: 4, md: 5 },
          background:
            "linear-gradient(120deg, rgba(184,92,56,0.12), rgba(47,111,124,0.10)), #fbf8f3"
        }}
      >
        <Typography variant="h5" sx={{ mb: 1.5 }}>
          Provalo tu stesso
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 520, mx: "auto", mb: 3 }}>
          Apri la tela, disegna, poi firma e condividi. La prova non si argomenta: si mostra.
        </Typography>
        <Button variant="contained" size="large" onClick={onCompose}>
          Inizia a disegnare
        </Button>
      </Box>
    </Stack>
  );
}
