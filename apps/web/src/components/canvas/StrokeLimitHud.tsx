"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useStrokeStore } from "@/lib/stroke/store";
import {
  STROKE_LIMITS,
  STROKE_LIMIT_WARNING_RATIO,
  describeStrokeLimits,
  formatCount
} from "@/lib/stroke/limits";

/**
 * Indicatore live dei limiti di complessità del disegno.
 * Mostra il consumo attuale rispetto ai limiti e cambia colore avvicinandosi al tetto.
 */
export function StrokeLimitHud() {
  const strokes = useStrokeStore((state) => state.strokes.length);
  const totalPoints = useStrokeStore((state) => state.totalPoints);

  const atLimit =
    strokes >= STROKE_LIMITS.maxStrokes || totalPoints >= STROKE_LIMITS.maxPoints;
  const ratio = Math.max(
    strokes / STROKE_LIMITS.maxStrokes,
    totalPoints / STROKE_LIMITS.maxPoints
  );
  const warning = !atLimit && ratio >= STROKE_LIMIT_WARNING_RATIO;

  const accent = atLimit ? "error.main" : warning ? "warning.main" : "text.primary";
  const borderColor = atLimit ? "error.main" : warning ? "warning.main" : "divider";

  return (
    <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          px: 1,
          py: 0.4,
          borderRadius: 999,
          border: "1px solid",
          borderColor,
          bgcolor: "rgba(251,248,243,0.86)",
          backdropFilter: "blur(10px)",
          color: "text.secondary",
          fontSize: "0.72rem",
          letterSpacing: "0.04em"
        }}
      >
        <Typography component="span" sx={{ fontSize: "inherit", fontWeight: 700, color: accent }}>
          {strokes}/{STROKE_LIMITS.maxStrokes}
        </Typography>
        <Typography component="span" sx={{ fontSize: "inherit" }}>
          tratti
        </Typography>
        <Box sx={{ width: "1px", height: 12, bgcolor: "divider" }} />
        <Typography component="span" sx={{ fontSize: "inherit", fontWeight: 700, color: accent }}>
          {formatCount(totalPoints)}/{formatCount(STROKE_LIMITS.maxPoints)}
        </Typography>
        <Typography component="span" sx={{ fontSize: "inherit" }}>
          punti
        </Typography>
      </Box>
      {atLimit && (
        <Typography variant="caption" sx={{ color: "error.main", fontWeight: 600 }}>
          Limite di {describeStrokeLimits()} raggiunto: invia o azzera per continuare.
        </Typography>
      )}
    </Stack>
  );
}
