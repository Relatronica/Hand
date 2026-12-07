"use client";

import { useState } from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { reflectionAnswers, reflectionCurrent } from "@/lib/content";
import type { StrokePayload } from "@/lib/stroke/types";
import { StrokePreview } from "../StrokePreview";
import { StrokeViewerModal } from "../StrokeViewerModal";

export function RiflessioniView({ onCompose }: { onCompose: () => void }) {
  const [viewerStrokes, setViewerStrokes] = useState<StrokePayload[] | null>(null);

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
          Riflessioni
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          Il taccuino collettivo
        </Typography>
      </Box>

      <Box sx={{ borderRadius: "18px", p: { xs: 2.5, md: 3.5 }, bgcolor: "#1c1917", color: "#fbf8f3" }}>
        <Typography
          variant="overline"
          sx={{ display: "block", letterSpacing: "0.14em", color: "rgba(251,248,243,0.6)", mb: 1.25 }}
        >
          Domanda aperta · {reflectionCurrent.timeLeft}
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.25, mb: 1.5, letterSpacing: "-0.01em" }}>
          {reflectionCurrent.question}
        </Typography>
        <Typography variant="body2" sx={{ color: "rgba(251,248,243,0.72)", mb: 2.5, maxWidth: 560 }}>
          {reflectionCurrent.subtitle}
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

      <Box>
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ display: "block", lineHeight: 1.2, mb: 1.5 }}
        >
          Risposte · {reflectionAnswers.length}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }
          }}
        >
          {reflectionAnswers.map((answer) => (
            <Card key={answer.id} sx={{ p: 1.5 }}>
              <StrokePreview
                strokes={answer.drawing}
                width="100%"
                height={140}
                onClick={() => setViewerStrokes(answer.drawing)}
              />
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1.25, px: 0.5 }}>
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    bgcolor: "action.selected",
                    color: "text.primary"
                  }}
                >
                  {answer.avatar}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" sx={{ display: "block", fontWeight: 600, lineHeight: 1.2 }}>
                    {answer.author}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                    {answer.time}
                  </Typography>
                </Box>
              </Stack>
            </Card>
          ))}
        </Box>
      </Box>

      {viewerStrokes && (
        <StrokeViewerModal strokes={viewerStrokes} onClose={() => setViewerStrokes(null)} />
      )}
    </Stack>
  );
}
