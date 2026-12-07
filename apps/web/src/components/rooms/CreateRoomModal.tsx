"use client";

import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DrawOutlinedIcon from "@mui/icons-material/DrawOutlined";
import { useStrokeStore, selectStrokes } from "@/lib/stroke/store";
import { serializeStrokes } from "@/lib/stroke/serializer";
import { StrokePreview } from "../social/StrokePreview";
import { RoomIconDrawer } from "./RoomIconDrawer";

const CANVAS_BG = "#fbf8f3";

const colorPalette = [
  "#b85c38", "#c98a2b", "#2f6f7c", "#5a8c5a", "#7c5c8c",
  "#b87333", "#6b7280", "#1c1917"
];

interface CreateRoomModalProps {
  onClose: () => void;
  onCreate: (room: { name: string; color: string; icon: unknown }) => void;
}

export function CreateRoomModal({ onClose, onCreate }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorPalette[0]);
  const [showIconDrawer, setShowIconDrawer] = useState(false);
  const strokes = useStrokeStore(selectStrokes);
  const resetSession = useStrokeStore((state) => state.resetSession);

  useEffect(() => {
    resetSession();
    return () => {
      resetSession();
    };
  }, [resetSession]);

  const iconPreview = strokes.length > 0 ? serializeStrokes(strokes) : [];

  const handleCreate = () => {
    if (!name.trim()) return;

    const icon = iconPreview.length > 0 ? iconPreview : undefined;
    onCreate({
      name: name.trim(),
      color: selectedColor,
      icon
    });
    resetSession();
  };

  return (
    <>
      <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ mb: 3, textAlign: "center" }}>
            <Typography variant="h6" gutterBottom>
              Crea una stanza
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Scegli un nome, un colore e disegna un&apos;icona
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              handleCreate();
            }}
          >
            <TextField
              id="room-name"
              label="Nome stanza"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome della stanza"
              autoFocus
              fullWidth
              required
              slotProps={{ htmlInput: { minLength: 2, maxLength: 30 } }}
              sx={{ mb: 3 }}
            />

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ mb: 1.5 }}>
                Colore
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                {colorPalette.map((col) => (
                  <Box
                    key={col}
                    component="button"
                    type="button"
                    aria-label={`Colore ${col}`}
                    onClick={() => setSelectedColor(col)}
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      cursor: "pointer",
                      bgcolor: col,
                      border: "2px solid",
                      borderColor: selectedColor === col ? "text.primary" : "divider"
                    }}
                  />
                ))}
              </Stack>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Stack
                direction="row"
                sx={{ mb: 1.5, alignItems: "center", justifyContent: "space-between" }}
              >
                <Typography variant="body2">Icona (opzionale)</Typography>
                {iconPreview.length > 0 && (
                  <Button size="small" variant="text" color="inherit" onClick={resetSession}>
                    Cancella
                  </Button>
                )}
              </Stack>
              <Box
                role="button"
                tabIndex={0}
                aria-label="Disegna l'icona della stanza"
                onClick={() => setShowIconDrawer(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setShowIconDrawer(true);
                  }
                }}
                sx={{
                  width: "100%",
                  minHeight: 132,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  borderRadius: 2,
                  border: "1px dashed",
                  borderColor: "divider",
                  bgcolor: CANVAS_BG,
                  overflow: "hidden",
                  transition: "border-color .2s",
                  "&:hover": { borderColor: "text.secondary" }
                }}
              >
                {iconPreview.length > 0 ? (
                  <StrokePreview strokes={iconPreview} width="100%" height={132} />
                ) : (
                  <Stack spacing={0.5} sx={{ alignItems: "center", color: "text.secondary", py: 3 }}>
                    <DrawOutlinedIcon fontSize="small" />
                    <Typography variant="caption">Tocca per disegnare l&apos;icona</Typography>
                  </Stack>
                )}
              </Box>
            </Box>

            <Stack direction="row" spacing={1}>
              <Button fullWidth variant="text" color="inherit" onClick={onClose}>
                Annulla
              </Button>
              <Button fullWidth type="submit" variant="contained" color="inherit" disabled={!name.trim()}>
                Crea stanza
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>
      {showIconDrawer && <RoomIconDrawer onClose={() => setShowIconDrawer(false)} />}
    </>
  );
}
