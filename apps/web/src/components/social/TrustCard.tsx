"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

export function TrustCard({ onOpenManifesto }: { onOpenManifesto: () => void }) {
  return (
    <Box
      sx={{
        borderRadius: "18px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        p: 2.5
      }}
    >
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", lineHeight: 1.2, mb: 1 }}
      >
        Prove di autenticità
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Come garantiamo il fatto a mano
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Ogni segno registra pressione, ritmo e pause. Il replay vettoriale e la firma Web Crypto
        certificano che dietro c&apos;è una mano, non una macchina.
      </Typography>
      <Button
        onClick={onOpenManifesto}
        size="small"
        color="primary"
        endIcon={<ArrowForwardIcon fontSize="small" />}
        sx={{ px: 0, bgcolor: "transparent", "&:hover": { bgcolor: "transparent" } }}
      >
        Leggi il manifesto
      </Button>
    </Box>
  );
}
