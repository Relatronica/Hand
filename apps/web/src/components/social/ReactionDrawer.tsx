"use client";

import { useRef, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Slider from "@mui/material/Slider";
import { useStrokeStore, selectStrokes } from "@/lib/stroke/store";
import type { StrokePath, StrokePoint } from "@/lib/stroke/types";

const CANVAS_BG = "#fbf8f3";
const palette = ["#1c1917", "#c98a2b", "#b85c38", "#2f6f7c", "#5a8c5a"];

interface ReactionDrawerProps {
  postId: string;
  onClose: () => void;
  onSend: (strokes: StrokePath[]) => void;
}

export function ReactionDrawer({ onClose, onSend }: ReactionDrawerProps) {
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
    const point: StrokePoint = {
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

  const handleSend = () => {
    if (!strokes.length) return;
    onSend(strokes);
    resetSession();
    onClose();
  };

  const handleReset = () => {
    resetSession();
  };

  return (
    <Box
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 1300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
        bgcolor: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(8px)"
      }}
    >
      <Paper sx={{ width: "100%", maxWidth: 500, p: 3 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Disegna una reazione
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Rispondi con un gesto, non con un like.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2, flexWrap: "wrap" }}>
          {palette.map((swatch) => (
            <Box
              key={swatch}
              component="button"
              type="button"
              onClick={() => setColor(swatch)}
              aria-label={`Colore ${swatch}`}
              sx={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                cursor: "pointer",
                bgcolor: swatch,
                border: "2px solid",
                borderColor: color === swatch ? "text.primary" : "divider"
              }}
            />
          ))}
          <Box sx={{ flex: 1, minWidth: 100, ml: 1 }}>
            <Slider
              size="small"
              min={1}
              max={6}
              step={0.2}
              value={width}
              onChange={(_, value) => setWidth(value as number)}
              aria-label="Spessore tratto"
            />
          </Box>
        </Stack>

        <Box
          sx={{
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
            bgcolor: CANVAS_BG,
            mb: 2
          }}
        >
          <Box
            component="canvas"
            ref={canvasRef}
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
            onPointerUp={handlePointer}
            onPointerCancel={handlePointer}
            sx={{ width: "100%", height: 200, display: "block", cursor: "crosshair" }}
          />
        </Box>

        <Stack direction="row" spacing={1}>
          <Button fullWidth variant="text" color="inherit" onClick={onClose}>
            Annulla
          </Button>
          <Button variant="text" color="inherit" onClick={handleReset}>
            Reset
          </Button>
          <Button
            fullWidth
            variant="contained"
            color="inherit"
            onClick={handleSend}
            disabled={!strokes.length}
          >
            Invia reazione
          </Button>
        </Stack>
      </Paper>
    </Box>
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
