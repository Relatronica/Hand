"use client";

import { useCallback, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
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

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // setTransform (non scale) per evitare trasformazioni cumulative a ogni render
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawCanvas(ctx, [...strokes, ...(activeStroke ? [activeStroke] : [])]);
  }, [strokes, activeStroke]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => draw());
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [draw]);

  const handlePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const point: StrokePoint = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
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

  return (
    <Dialog
      fullScreen
      open
      onClose={onClose}
      slotProps={{ paper: { sx: { borderRadius: 0, backgroundImage: "none", bgcolor: CANVAS_BG } } }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", px: 2, py: 1.5 }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              Disegna una reazione
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Rispondi con un gesto, non con un like.
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label="Chiudi">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box sx={{ position: "relative", flex: 1, minHeight: 0 }}>
          <Box
            component="canvas"
            ref={canvasRef}
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
            onPointerUp={handlePointer}
            onPointerCancel={handlePointer}
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              display: "block",
              touchAction: "none",
              cursor: "crosshair"
            }}
          />
        </Box>

        <Box
          sx={{
            px: 2,
            pt: 1.5,
            pb: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper"
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5, flexWrap: "wrap" }}>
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

          <Stack direction="row" spacing={1}>
            <Button variant="text" color="inherit" onClick={onClose}>
              Annulla
            </Button>
            <Button variant="text" color="inherit" onClick={resetSession}>
              Reset
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="contained"
              color="primary"
              onClick={handleSend}
              disabled={!strokes.length}
            >
              Invia reazione
            </Button>
          </Stack>
        </Box>
      </Box>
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
