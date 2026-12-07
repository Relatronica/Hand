"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PrivacyCenterDashboard } from "@/components/privacy/PrivacyCenterDashboard";

export function PrivacyView() {
  return (
    <Stack spacing={2.5}>
      <Box>
        <Chip label="Privacy & GDPR" color="primary" variant="outlined" size="small" />
        <Typography variant="h4" sx={{ mt: 1.5, mb: 1 }}>
          I tuoi dati, sotto il tuo controllo
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Trattiamo stroke, pressione e watermark come dati sensibili. Qui puoi scaricare le tue
          informazioni, gestire i consensi e aprire richieste in autonomia.
        </Typography>
      </Box>
      <PrivacyCenterDashboard />
    </Stack>
  );
}
