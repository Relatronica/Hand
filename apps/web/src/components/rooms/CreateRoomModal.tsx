"use client";

import { useState, useRef, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useStrokeStore, selectStrokes } from "@/lib/stroke/store";
import type { StrokePath } from "@/lib/stroke/types";
import { serializeStrokes } from "@/lib/stroke/serializer";

const CANVAS_BG = "#fbf8f3";

const colorPalette = [
  "#b85c38", "#c98a2b", "#2f6f7c", "#5a8c5a", "#7c5c8c",
  "#b87333", "#6b7280", "#1c1917"
];

const iconPalette = ["#f4f1ec", "#f58a07", "#f14668", "#7dd3fc"];

interface CreateRoomModalProps {
  onClose: () => void;
  onCreate: (room: { name: string; color: string; icon: unknown }) => void;
}

export function CreateRoomModal({ onClose, onCreate }: CreateRoomModalProps) {
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorPalette[0]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useStrokeStore(selectStrokes);
  const activeStroke = useStrokeStore((state) => state.activeStroke);
  const color = useStrokeStore((state) => state.color);
  const width = useStrokeStore((state) => state.width);
  const setColor = useStrokeStore((state) => state.setColor);
  const setWidth = useStrokeStore((state) => state.setWidth);
  const startStroke = useStrokeStore((state) => state.startStroke);
  const appendPoint = useStrokeStore((state) => state.appendPoint);
  const endStroke = useStrokeStore((state) => state.endStroke);
  const resetSession = useStrokeStore((state) => state.resetSession);

  useEffect(() => {
    resetSession();
    return () => {
      resetSession();
    };
  }, [resetSession]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    redrawCanvas(ctx, [...strokes, ...(activeStroke ? [activeStroke] : [])]);
  }, [strokes, activeStroke]);

  const handlePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const point = {
      x: ((event.clientX - rect.left) / rect.width) * (canvas.width / dpr),
      y: ((event.clientY - rect.top) / rect.height) * (canvas.height / dpr),
      pressure: event.pressure || 0.5,
      t: performance.now()
    };

    if (event.type === "pointerdown") {
      canvas.setPointerCapture(event.pointerId);
      startStroke(point);
    } else if (event.type === "pointermove" && activeStroke && event.buttons === 1) {
      appendPoint(point);
    } else if (event.type === "pointerup" || event.type === "pointercancel") {
      canvas.releasePointerCapture(event.pointerId);
      if (activeStroke) {
        endStroke();
      }
    }
  };

  const handleCreate = () => {
    if (!name.trim()) return;

    const icon = strokes.length > 0 ? serializeStrokes(strokes) : undefined;
    onCreate({
      name: name.trim(),
      color: selectedColor,
      icon
    });
    resetSession();
  };

  const handleReset = () => {
    resetSession();
  };

  return (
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
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              Icona (opzionale)
            </Typography>
            <Box
              sx={{
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                overflow: "hidden",
                bgcolor: CANVAS_BG
              }}
            >
              <Box
                component="canvas"
                ref={canvasRef}
                onPointerDown={handlePointer}
                onPointerMove={handlePointer}
                onPointerUp={handlePointer}
                onPointerCancel={handlePointer}
                sx={{ width: "100%", height: 120, display: "block", cursor: "crosshair" }}
              />
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1 }}>
              {iconPalette.map((swatch) => (
                <Box
                  key={swatch}
                  component="button"
                  type="button"
                  aria-label={`Colore tratto ${swatch}`}
                  onClick={() => setColor(swatch)}
                  sx={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    cursor: "pointer",
                    bgcolor: swatch,
                    border: "2px solid",
                    borderColor: color === swatch ? "text.primary" : "divider"
                  }}
                />
              ))}
              <Box sx={{ flex: 1, mx: 1 }}>
                <Slider
                  size="small"
                  min={1}
                  max={4}
                  step={0.2}
                  value={width}
                  onChange={(_, value) => setWidth(value as number)}
                  aria-label="Spessore tratto"
                />
              </Box>
              <Button size="small" variant="text" color="inherit" onClick={handleReset}>
                Reset
              </Button>
            </Stack>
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
  );
}

function redrawCanvas(ctx: CanvasRenderingContext2D, strokes: StrokePath[]) {
  ctx.save();
  ctx.fillStyle = CANVAS_BG;
  ctx.fillRect(
    0,
    0,
    ctx.canvas.width / (window.devicePixelRatio || 1),
    ctx.canvas.height / (window.devicePixelRatio || 1)
  );
  ctx.restore();

  strokes.forEach((stroke) => {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    stroke.points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();
  });
}
