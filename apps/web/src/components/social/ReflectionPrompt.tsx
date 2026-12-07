"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

type ReflectionPromptProps = {
  onCompose: () => void;
};

export function ReflectionPrompt({ onCompose }: ReflectionPromptProps) {
  return (
    <Box
      sx={{
        borderRadius: "18px",
        p: { xs: 2.5, md: 3.5 },
        bgcolor: "#1c1917",
        color: "#fbf8f3"
      }}
    >
      <Typography
        variant="overline"
        sx={{ display: "block", letterSpacing: "0.14em", color: "rgba(251,248,243,0.6)", mb: 1.25 }}
      >
        Riflessione · Taccuino collettivo
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.25, mb: 1.5, letterSpacing: "-0.01em" }}>
        Quando è stata l&apos;ultima volta che hai fatto una cosa lenta, apposta?
      </Typography>
      <Typography variant="body2" sx={{ color: "rgba(251,248,243,0.72)", mb: 2.5, maxWidth: 560 }}>
        Rispondi con un disegno, non con un commento. Le risposte si leggono insieme, una accanto
        all&apos;altra.
      </Typography>
      <Button
        onClick={onCompose}
        variant="contained"
        endIcon={<ArrowForwardIcon />}
        sx={{ bgcolor: "#fbf8f3", color: "#1c1917", "&:hover": { bgcolor: "#f3ede0" } }}
      >
        Rispondi con un disegno
      </Button>
    </Box>
  );
}
