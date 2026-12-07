"use client";

import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import { StudioBox } from "@/components/canvas/StudioBox";

type CanvasOverlayProps = {
  open: boolean;
  onClose: () => void;
  origin?: "feed" | "reflection";
  /** Nome della stanza attiva, inoltrato al pannello di condivisione. */
  roomName?: string;
};

export function CanvasOverlay({ open, onClose, origin = "feed", roomName }: CanvasOverlayProps) {
  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { borderRadius: 0, backgroundImage: "none" } } }}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          p: { xs: 1, md: 1.5 }
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", px: 1, py: 0.5 }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
              Atelier live
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {origin === "reflection" ? "Rispondi alla domanda collettiva" : "Disegna e invia nel feed"}
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label="Chiudi la tela">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box sx={{ flex: 1, minHeight: 0, display: "flex" }}>
          <StudioBox onSent={onClose} origin={origin} roomName={roomName} />
        </Box>
      </Box>
    </Dialog>
  );
}
