"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import type { StrokePayload } from "@/lib/stroke/types";

const CANVAS_BG = "#fbf8f3";

interface StrokeViewerModalProps {
  strokes: StrokePayload[];
  onClose: () => void;
}

export function StrokeViewerModal({ strokes, onClose }: StrokeViewerModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Convert StrokePayload to a format we can replay
  const totalDuration = strokes.reduce((acc, stroke) => acc + stroke.durationMs, 0);

  // Animate modal appearance
  useEffect(() => {
    setIsVisible(true);
    // Auto-play when modal opens
    if (strokes.length) {
      setTimeout(() => setIsPlaying(true), 300);
    }
  }, [strokes.length]);

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Setup canvas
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
    resetCanvas();
  }, [resetCanvas, strokes]);

  // Calculate bounds for centering
  const getBounds = useCallback(() => {
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    strokes.forEach((stroke) => {
      stroke.points.forEach(([x, y]) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      });
    });

    return { minX, minY, maxX, maxY };
  }, [strokes]);

  // Replay animation
  useEffect(() => {
    if (!isPlaying || !strokes.length) return;

    const bounds = getBounds();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const canvasWidth = rect.width;
    const canvasHeight = rect.height;

    // Calculate scale and offset for centering
    const contentWidth = bounds.maxX - bounds.minX;
    const contentHeight = bounds.maxY - bounds.minY;
    const padding = 40;
    const scaleX = (canvasWidth - padding * 2) / Math.max(contentWidth, 1);
    const scaleY = (canvasHeight - padding * 2) / Math.max(contentHeight, 1);
    const scale = Math.min(scaleX, scaleY, 1);
    const offsetX = (canvasWidth - contentWidth * scale) / 2 - bounds.minX * scale;
    const offsetY = (canvasHeight - contentHeight * scale) / 2 - bounds.minY * scale;

    let animationFrame: number;
    const startTime = performance.now();
    let accumulatedTime = 0;
    let strokeIndex = 0;
    resetCanvas();

    const draw = () => {
      if (!canvas || !ctx) return;

      const now = performance.now();
      const elapsed = now - startTime;
      setProgress(Math.min(accumulatedTime / totalDuration, 1));

      if (strokeIndex >= strokes.length) {
        setIsPlaying(false);
        setProgress(1);
        return;
      }

      const stroke = strokes[strokeIndex];
      if (!stroke) {
        setIsPlaying(false);
        return;
      }

      // Tempo trascorso dall'inizio dello stroke corrente
      const strokeStartTime = accumulatedTime;
      const strokeElapsed = Math.max(0, elapsed - strokeStartTime);

      // Stroke corrente completato: passa al successivo
      if (strokeElapsed >= stroke.durationMs) {
        accumulatedTime += stroke.durationMs;
        strokeIndex += 1;
        setCurrentIndex(strokeIndex);

        if (strokeIndex < strokes.length) {
          animationFrame = requestAnimationFrame(draw);
        } else {
          setIsPlaying(false);
          setProgress(1);
        }
        return;
      }

      // Quanti punti dello stroke corrente disegnare in base al tempo
      const pointsPerMs = stroke.points.length / Math.max(stroke.durationMs, 1);
      const targetPointIndex = Math.min(
        Math.floor(strokeElapsed * pointsPerMs),
        stroke.points.length - 1
      );

      // Redraw all strokes up to current, then current stroke up to current point
      resetCanvas();

      // Draw completed strokes
      for (let i = 0; i < strokeIndex; i++) {
        const s = strokes[i];
        if (!s) continue;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width * scale;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        s.points.forEach(([x, y], idx) => {
          const px = x * scale + offsetX;
          const py = y * scale + offsetY;
          if (idx === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        });
        ctx.stroke();
      }

      // Draw current stroke up to current point
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width * scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();

      const pointsToDraw = stroke.points.slice(0, targetPointIndex + 1);
      pointsToDraw.forEach(([x, y], index) => {
        const px = x * scale + offsetX;
        const py = y * scale + offsetY;
        if (index === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      });
      ctx.stroke();

      if (accumulatedTime < totalDuration && strokeIndex < strokes.length) {
        animationFrame = requestAnimationFrame(draw);
      } else {
        setIsPlaying(false);
        setProgress(1);
      }
    };

    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, resetCanvas, strokes, totalDuration, getBounds]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(), 200);
  };

  const handleReplay = () => {
    setIsPlaying(true);
    setProgress(0);
    setCurrentIndex(0);
  };

  if (!strokes.length) return null;

  return (
    <Box
      onClick={handleClose}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 1300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 3,
        bgcolor: "rgba(0,0,0,0.9)",
        backdropFilter: "blur(12px)",
        opacity: isVisible ? 1 : 0,
        transition: "opacity .2s ease-in-out"
      }}
    >
      <Paper
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: "100%",
          height: "100%",
          maxWidth: "90vw",
          maxHeight: "90vh",
          p: 3,
          display: "flex",
          flexDirection: "column",
          transform: isVisible ? "scale(1)" : "scale(0.95)",
          transition: "transform .2s ease-in-out"
        }}
      >
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Replay del gesto
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {strokes.length} tratti · {Math.round(totalDuration / 1000)}s
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small" aria-label="Chiudi">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            position: "relative",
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
            sx={{ width: "100%", height: "100%", display: "block" }}
          />
        </Box>

        <Box sx={{ mt: 3 }}>
          <Button
            fullWidth
            variant="contained"
            color="inherit"
            onClick={handleReplay}
            disabled={isPlaying}
            sx={{ mb: 1.5 }}
          >
            {isPlaying ? "Riproduzione..." : "Riproduci"}
          </Button>

          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Tratto {currentIndex + 1}/{strokes.length || 1}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {Math.round(progress * 100)}%
            </Typography>
          </Box>
          <Box
            sx={{
              height: 4,
              borderRadius: 999,
              bgcolor: "rgba(255,255,255,0.07)",
              overflow: "hidden"
            }}
          >
            <Box
              sx={{
                width: `${progress * 100}%`,
                height: "100%",
                borderRadius: 999,
                bgcolor: "primary.main",
                transition: "width .1s linear"
              }}
            />
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
