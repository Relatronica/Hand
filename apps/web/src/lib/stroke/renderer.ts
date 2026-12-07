import type { ToolType } from "./types";

/** Punto disegnabile: compatibile sia con StrokePoint sia con i punti decodificati da StrokePayload. */
export interface RenderPoint {
  x: number;
  y: number;
  pressure: number;
  t: number;
}

export interface StrokeStyle {
  color: string;
  width: number;
  tool: ToolType;
}

interface ToolProfile {
  /** Moltiplica lo spessore scelto dall'utente. */
  widthMultiplier: number;
  /** Se false lo spessore resta costante per tutta la durata del tratto. */
  variableWidth: boolean;
  /** Quanto la velocità del gesto assottiglia il tratto (0 = niente, 1 = massimo). */
  velocityInfluence: number;
  /** Limiti dello spessore variabile rispetto allo spessore base. */
  minRatio: number;
  maxRatio: number;
  /** Quanto il colore è mescolato con lo sfondo carta (resa "trasparente" restando opaca). */
  paperMix: number;
}

const PAPER = "#fbf8f3";
/** Velocità (px/ms) oltre la quale il tratto è considerato "veloce" e quindi più sottile. */
const SPEED_REF = 1.6;

const PROFILES: Record<ToolType, ToolProfile> = {
  pen: { widthMultiplier: 1, variableWidth: true, velocityInfluence: 0.55, minRatio: 0.35, maxRatio: 1.3, paperMix: 0 },
  pencil: { widthMultiplier: 0.55, variableWidth: true, velocityInfluence: 0.4, minRatio: 0.5, maxRatio: 1.1, paperMix: 0.2 },
  marker: { widthMultiplier: 2.6, variableWidth: false, velocityInfluence: 0, minRatio: 1, maxRatio: 1, paperMix: 0.5 }
};

export function getToolProfile(tool: ToolType): ToolProfile {
  return PROFILES[tool] ?? PROFILES.pen;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function midpoint(a: RenderPoint, b: RenderPoint): { x: number; y: number } {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function hexToRgb(color: string): { r: number; g: number; b: number } | null {
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  if (full.length !== 6) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some((v) => Number.isNaN(v))) return null;
  return { r, g, b };
}

function mixColor(color: string, target: string, amount: number): string {
  if (amount <= 0) return color;
  const a = hexToRgb(color);
  const b = hexToRgb(target);
  if (!a || !b) return color;
  const r = Math.round(a.r + (b.r - a.r) * amount);
  const g = Math.round(a.g + (b.g - a.g) * amount);
  const bl = Math.round(a.b + (b.b - a.b) * amount);
  return `rgb(${r}, ${g}, ${bl})`;
}

function speedAt(points: readonly RenderPoint[], index: number): number {
  const i = index <= 0 ? 1 : index;
  if (i >= points.length) return 0;
  const dt = Math.max(points[i].t - points[i - 1].t, 1);
  const dx = points[i].x - points[i - 1].x;
  const dy = points[i].y - points[i - 1].y;
  return Math.hypot(dx, dy) / dt;
}

/** Spessore del tratto nel punto `index`, derivato da velocità e pressione. */
function strokeWidthAt(
  points: readonly RenderPoint[],
  index: number,
  baseWidth: number,
  profile: ToolProfile
): number {
  const base = baseWidth * profile.widthMultiplier;
  if (!profile.variableWidth) return base;
  const speedFactor = clamp(speedAt(points, index) / SPEED_REF, 0, 1);
  const velFactor = 1 - speedFactor * profile.velocityInfluence;
  const pressure = clamp(points[index]?.pressure ?? 0.5, 0, 1);
  // Pressione 0.5 = neutro: così mouse/trackpad (pressione fissa) contano solo per velocità.
  const pressureFactor = 0.6 + pressure * 0.8;
  const width = base * velFactor * pressureFactor;
  return clamp(width, base * profile.minRatio, base * profile.maxRatio);
}

function applyStyle(ctx: CanvasRenderingContext2D, color: string, profile: ToolProfile): void {
  const strokeColor = mixColor(color, PAPER, profile.paperMix);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

function drawDot(ctx: CanvasRenderingContext2D, point: RenderPoint, width: number): void {
  ctx.beginPath();
  ctx.arc(point.x, point.y, Math.max(width / 2, 0.6), 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Disegna un intero tratto con spessore variabile (velocità/pressione) e
 * ammorbidimento tramite curve quadratiche sui punti medi.
 */
export function drawStroke(
  ctx: CanvasRenderingContext2D,
  points: readonly RenderPoint[],
  { color, width, tool }: StrokeStyle
): void {
  if (!points.length) return;
  const profile = getToolProfile(tool);
  applyStyle(ctx, color, profile);

  if (points.length === 1) {
    drawDot(ctx, points[0], strokeWidthAt(points, 0, width, profile));
    return;
  }

  if (points.length === 2) {
    ctx.lineWidth =
      (strokeWidthAt(points, 0, width, profile) + strokeWidthAt(points, 1, width, profile)) / 2;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    ctx.lineTo(points[1].x, points[1].y);
    ctx.stroke();
    return;
  }

  // Primo segmento: da p0 verso il primo punto medio, con p1 come punto di controllo.
  let prevMid = midpoint(points[1], points[2]);
  ctx.lineWidth = strokeWidthAt(points, 1, width, profile);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  ctx.quadraticCurveTo(points[1].x, points[1].y, prevMid.x, prevMid.y);
  ctx.stroke();

  for (let i = 2; i < points.length - 1; i += 1) {
    const mid = midpoint(points[i], points[i + 1]);
    ctx.lineWidth = strokeWidthAt(points, i, width, profile);
    ctx.beginPath();
    ctx.moveTo(prevMid.x, prevMid.y);
    ctx.quadraticCurveTo(points[i].x, points[i].y, mid.x, mid.y);
    ctx.stroke();
    prevMid = mid;
  }

  // Coda: chiude dolcemente fino all'ultimo punto reale.
  const last = points[points.length - 1];
  ctx.lineWidth = strokeWidthAt(points, points.length - 1, width, profile);
  ctx.beginPath();
  ctx.moveTo(prevMid.x, prevMid.y);
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

/**
 * Versione incrementale di drawStroke: disegna solo l'ultimo segmento aggiunto.
 * Il risultato è identico a drawStroke sull'intero tratto, ma con costo O(1) per punto.
 */
export function drawActiveSegment(
  ctx: CanvasRenderingContext2D,
  points: readonly RenderPoint[],
  { color, width, tool }: StrokeStyle
): void {
  const n = points.length;
  if (n === 0) return;
  const profile = getToolProfile(tool);
  applyStyle(ctx, color, profile);

  if (n === 1) {
    drawDot(ctx, points[0], strokeWidthAt(points, 0, width, profile));
    return;
  }
  // Con due soli punti non c'è ancora una curva: la punta resta coperta dal punto iniziale.
  if (n === 2) return;

  const i = n - 2;
  const from = i === 1 ? points[0] : midpoint(points[i - 1], points[i]);
  const mid = midpoint(points[i], points[i + 1]);
  ctx.lineWidth = strokeWidthAt(points, i, width, profile);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(points[i].x, points[i].y, mid.x, mid.y);
  ctx.stroke();
}
