import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { STROKE_LIMITS } from "./limits";
import type { StrokePoint, StrokeStore, StrokeStoreState } from "./types";

const defaultState: StrokeStoreState = {
  strokes: [],
  totalDurationMs: 0,
  totalPoints: 0,
  tool: "pen",
  color: "#1c1917",
  width: 2.2
};

export const useStrokeStore = create<StrokeStore>()(
  devtools((set, get) => ({
    ...defaultState,
    setTool: (tool) => set({ tool }),
    setColor: (color) => set({ color }),
    setWidth: (width) => set({ width }),
    startStroke: (point: StrokePoint) =>
      set((state) => {
        if (state.strokes.length >= STROKE_LIMITS.maxStrokes) return state;
        if (state.totalPoints >= STROKE_LIMITS.maxPoints) return state;
        const now = performance.now();
        const sessionStartedAt = state.sessionStartedAt ?? now;
        const newStroke = {
          id: crypto.randomUUID(),
          tool: state.tool,
          color: state.color,
          width: state.width,
          startedAt: now,
          durationMs: 0,
          points: [point]
        };
        return {
          ...state,
          sessionStartedAt,
          activeStroke: newStroke,
          totalPoints: state.totalPoints + 1
        };
      }),
    appendPoint: (point: StrokePoint) =>
      set((state) => {
        if (!state.activeStroke) return state;
        if (state.totalPoints >= STROKE_LIMITS.maxPoints) return state;
        const points = [...state.activeStroke.points, point];
        return {
          ...state,
          activeStroke: { ...state.activeStroke, points },
          totalPoints: state.totalPoints + 1
        };
      }),
    endStroke: () =>
      set((state) => {
        if (!state.activeStroke) return state;
        const endedAt = performance.now();
        const durationMs = endedAt - state.activeStroke.startedAt;
        const stroke = {
          ...state.activeStroke,
          endedAt,
          durationMs
        };
        return {
          ...state,
          strokes: [...state.strokes, stroke],
          totalDurationMs: state.totalDurationMs + durationMs,
          activeStroke: undefined
        };
      }),
    resetSession: () => set(() => ({ ...defaultState })),
    hydrate: (strokes) =>
      set(() => ({
        ...defaultState,
        strokes,
        totalDurationMs: strokes.reduce((acc, stroke) => acc + stroke.durationMs, 0),
        totalPoints: strokes.reduce((acc, stroke) => acc + stroke.points.length, 0),
        sessionStartedAt: strokes[0]?.startedAt
      }))
  }))
);

export const selectStrokes = (state: StrokeStore) => state.strokes;
export const selectActiveStroke = (state: StrokeStore) => state.activeStroke;
export const selectStats = (state: StrokeStore) => ({
  totalDurationMs: state.totalDurationMs,
  strokesCount: state.strokes.length,
  tool: state.tool
});

export const selectSessionMeta = (state: StrokeStore) => ({
  sessionStartedAt: state.sessionStartedAt,
  totalDurationMs: state.totalDurationMs
});

