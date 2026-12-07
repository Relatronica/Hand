export type ToolType = "pen" | "marker" | "pencil";

export interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
  t: number;
}

export interface StrokePath {
  id: string;
  tool: ToolType;
  color: string;
  width: number;
  points: StrokePoint[];
  durationMs: number;
  startedAt: number;
  endedAt?: number;
}

export interface StrokeStoreState {
  strokes: StrokePath[];
  activeStroke?: StrokePath;
  sessionStartedAt?: number;
  totalDurationMs: number;
  /** Punti totali della sessione (tratti salvati + tratto in corso). */
  totalPoints: number;
  tool: ToolType;
  color: string;
  width: number;
}

export interface StrokeStoreActions {
  setTool(tool: ToolType): void;
  setColor(color: string): void;
  setWidth(width: number): void;
  startStroke(point: StrokePoint): void;
  appendPoint(point: StrokePoint): void;
  endStroke(): void;
  resetSession(): void;
  hydrate(strokes: StrokePath[]): void;
}

export type StrokeStore = StrokeStoreState & StrokeStoreActions;

export interface SessionStatsPayload {
  totalDurationMs: number;
  strokesCount: number;
  avgPressure: number;
  avgSpeed: number;
}

export interface StrokePayload {
  id: string;
  tool: ToolType;
  color: string;
  width: number;
  durationMs: number;
  points: [number, number, number, number][];
}

export interface SessionPayload {
  sessionId: string;
  userId: string;
  deviceId: string;
  startedAt: number;
  endedAt: number;
  stats: SessionStatsPayload;
  strokes: StrokePayload[];
}

