"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

type ComposeBoxProps = {
  onCompose: () => void;
  /** Nome della stanza attiva: cambia il messaggio e chiarisce dove finisce il gesto. */
  roomName?: string;
};

export function ComposeBox({ onCompose, roomName }: ComposeBoxProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        p: 2,
        borderRadius: "16px",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper"
      }}
    >
      <Box
        sx={{
          width: 52,
          height: 52,
          flexShrink: 0,
          borderRadius: "14px",
          border: "1.5px dashed",
          borderColor: "divider",
          display: "grid",
          placeItems: "center",
          color: "text.secondary"
        }}
      >
        <DrawOutlinedIcon />
      </Box>
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
          {roomName ? `Disegna in «${roomName}»` : "Cosa disegni oggi?"}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {roomName
            ? "Il gesto entra nel feed della stanza: lo vedono solo le persone che sono dentro."
            : "Il tratto viene registrato mentre disegni. È così che si vede che è fatto a mano."}
        </Typography>
      </Stack>
      <Button
        onClick={onCompose}
        variant="contained"
        color="inherit"
        endIcon={<ArrowForwardIcon />}
        sx={{ flexShrink: 0, bgcolor: "#1c1917", color: "#fff", "&:hover": { bgcolor: "#2b2724" } }}
      >
        Apri la tela
      </Button>
    </Box>
  );
}
