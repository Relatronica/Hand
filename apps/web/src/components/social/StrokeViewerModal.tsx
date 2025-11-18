"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StrokePayload } from "@/lib/stroke/types";

const CANVAS_BG = "#050505";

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
    let startTime = performance.now();
    let accumulatedTime = 0;
    let strokeIndex = 0;
    let pointIndex = 0;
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

      // Calculate how many points to draw based on elapsed time for this stroke
      const strokeStartTime = accumulatedTime;
      const strokeElapsed = Math.max(0, elapsed - strokeStartTime);
      const pointsPerMs = stroke.points.length / Math.max(stroke.durationMs, 1);
      const targetPointIndex = Math.min(Math.floor(strokeElapsed * pointsPerMs), stroke.points.length - 1);

      if (targetPointIndex >= stroke.points.length) {
        // Move to next stroke
        accumulatedTime += stroke.durationMs;
        strokeIndex += 1;
        pointIndex = 0;
        setCurrentIndex(strokeIndex);
        
        if (strokeIndex < strokes.length) {
          animationFrame = requestAnimationFrame(draw);
        } else {
          setIsPlaying(false);
          setProgress(1);
        }
        return;
      }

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
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.9)",
        backdropFilter: "blur(12px)",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        opacity: isVisible ? 1 : 0,
        transition: "opacity 0.2s ease-in-out"
      }}
      onClick={handleClose}
    >
      <div
        className="card"
        style={{
          maxWidth: "90vw",
          maxHeight: "90vh",
          width: "100%",
          height: "100%",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          transform: isVisible ? "scale(1)" : "scale(0.95)",
          transition: "transform 0.2s ease-in-out",
          background: "rgba(8, 8, 12, 0.95)"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <div>
            <h3 style={{ margin: 0, marginBottom: "0.25rem" }}>Visualizzazione disegno</h3>
            <p className="status" style={{ margin: 0, fontSize: "0.85rem" }}>
              {strokes.length} stroke · {Math.round(totalDuration / 1000)}s
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            style={{
              padding: "0.5rem 0.75rem",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.12)",
              background: "transparent",
              color: "#f4f1ec",
              fontSize: "0.8rem",
              cursor: "pointer"
            }}
          >
            Chiudi
          </button>
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: "16px",
            border: "1px solid rgba(255,255,255,0.08)",
            overflow: "hidden",
            background: CANVAS_BG,
            position: "relative",
            minHeight: 0
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              display: "block"
            }}
          />
        </div>

        <div style={{ marginTop: "1.5rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <button
              type="button"
              onClick={handleReplay}
              disabled={isPlaying}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.12)",
                background: isPlaying ? "rgba(255,255,255,0.02)" : "rgba(244,241,236,0.12)",
                color: "#f4f1ec",
                fontSize: "0.85rem",
                cursor: isPlaying ? "not-allowed" : "pointer",
                fontWeight: 600
              }}
            >
              {isPlaying ? "Riproduzione..." : "Riproduci"}
            </button>
          </div>

          <div
            style={{
              height: 4,
              borderRadius: 999,
              background: "rgba(255,255,255,0.07)",
              marginBottom: "0.5rem"
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: "100%",
                borderRadius: 999,
                background: "rgba(244,241,236,0.9)",
                transition: "width 0.1s linear"
              }}
            />
          </div>
          <p className="status" style={{ margin: 0, fontSize: "0.75rem" }}>
            Stroke {currentIndex + 1}/{strokes.length || 1}
          </p>
        </div>
      </div>
    </div>
  );
}

