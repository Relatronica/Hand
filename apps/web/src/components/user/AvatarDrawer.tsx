"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import { drawStroke } from "@/lib/stroke/renderer";
import type { StrokePayload, ToolType } from "@/lib/stroke/types";

const CANVAS_BG = "#fbf8f3";
const palette = ["#1c1917", "#c98a2b", "#b85c38", "#2f6f7c", "#5a8c5a"];

interface AvatarDrawerProps {
  onClose: () => void;
  onSave: (strokes: StrokePayload[]) => void;
}

/** Disegno libero dell'avatar con stato locale (non tocca la sessione di disegno). */
export function AvatarDrawer({ onClose, onSave }: AvatarDrawerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<StrokePayload[]>([]);
  const activeRef = useRef<StrokePayload | null>(null);
  const [color, setColor] = useState(palette[0]);
  const [width, setWidth] = useState(3.4);
  const [count, setCount] = useState(0);
  const tool: ToolType = "pen";

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, rect.width, rect.height);

    const all = [...strokesRef.current, ...(activeRef.current ? [activeRef.current] : [])];
    all.forEach((stroke) => {
      drawStroke(ctx, toRenderPoints(stroke), {
        color: stroke.color,
        width: stroke.width,
        tool: stroke.tool
      });
    });
  }, []);

  useEffect(() => {
    draw();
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
    const point: [number, number, number, number] = [
      event.clientX - rect.left,
      event.clientY - rect.top,
      event.pressure || 0.5,
      performance.now()
    ];

    if (event.type === "pointerdown") {
      canvas.setPointerCapture(event.pointerId);
      activeRef.current = {
        id: crypto.randomUUID(),
        tool,
        color,
        width,
        durationMs: 0,
        points: [point]
      };
      draw();
    } else if (event.type === "pointermove" && activeRef.current && event.buttons === 1) {
      activeRef.current.points.push(point);
      activeRef.current.durationMs = Math.max(
        1,
        (activeRef.current.points.length - 1) * 16
      );
      draw();
    } else if (event.type === "pointerup" || event.type === "pointercancel") {
      canvas.releasePointerCapture(event.pointerId);
      if (activeRef.current) {
        if (activeRef.current.points.length > 1) {
          strokesRef.current.push(activeRef.current);
        }
        activeRef.current = null;
        setCount(strokesRef.current.length);
        draw();
      }
    }
  };

  const handleReset = () => {
    strokesRef.current = [];
    activeRef.current = null;
    setCount(0);
    draw();
  };

  const handleSave = () => {
    if (!strokesRef.current.length) return;
    onSave(strokesRef.current);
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
              Disegna il tuo avatar
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Un segno che ti rappresenta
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
              userSelect: "none",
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
                  borderColor: color === swatch ? "text.primary" : "transparent"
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
            <Button variant="text" color="inherit" onClick={handleReset} disabled={!count}>
              Reset
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button variant="contained" color="primary" onClick={handleSave} disabled={!count}>
              Usa questo avatar
            </Button>
          </Stack>
        </Box>
      </Box>
    </Dialog>
  );
}

function toRenderPoints(stroke: StrokePayload) {
  return stroke.points.map(([x, y, pressure, t]) => ({ x, y, pressure, t }));
}
