import type { StrokePayload, ToolType } from "@/lib/stroke/types";

/**
 * Avatar come segni: ogni avatar è una manciata di tratti vettoriali disegnati
 * a mano nello stesso linguaggio linea-inchiostro del resto di Lineografo.
 * Niente emoji: il rendering è monocromatico e indipendente dal sistema operativo.
 */

type Pt = [number, number];

/** Inchiostro unico per tutti i preset: coerenza con la palette del progetto. */
const INK = "#1c1917";

export interface AvatarPreset {
  id: string;
  label: string;
  strokes: StrokePayload[];
}

/* ------------------------------------------------------------------ */
/* Helper deterministici per disegnare i tratti                        */
/* ------------------------------------------------------------------ */

/** Piccola irregolarità "a mano", deterministica (nessun Math.random). */
function wob(seed: number, amp: number): number {
  if (!amp) return 0;
  const s = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 2 * amp;
}

function mkStroke(
  id: string,
  points: Pt[],
  width = 3.4,
  color = INK,
  tool: ToolType = "pen"
): StrokePayload {
  return {
    id,
    tool,
    color,
    width,
    durationMs: Math.max(1, (points.length - 1) * 16),
    points: points.map(([x, y], index) => [x, y, 0.5, index * 16])
  };
}

/** Interpolazione Catmull-Rom: curva morbida che passa per i punti di controllo. */
function spline(control: Pt[], per = 8, amp = 0, seed = 0): Pt[] {
  if (control.length < 2) return control;
  const cp = [control[0], ...control, control[control.length - 1]];
  const out: Pt[] = [];
  let k = 0;
  for (let i = 0; i < cp.length - 3; i += 1) {
    const [p0, p1, p2, p3] = [cp[i], cp[i + 1], cp[i + 2], cp[i + 3]];
    for (let s = 0; s < per; s += 1) {
      const t = s / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x + wob(seed + k, amp), y + wob(seed + k + 100, amp)]);
      k += 1;
    }
  }
  out.push(control[control.length - 1]);
  return out;
}

function curve(id: string, control: Pt[], opts: { amp?: number; seed?: number; width?: number } = {}): StrokePayload {
  return mkStroke(id, spline(control, 8, opts.amp ?? 0, opts.seed ?? 0), opts.width ?? 3.4);
}

/** Arco/ellisse campionato in coordinate assolute. */
function ellipsePts(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 30,
  amp = 0,
  seed = 0
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    pts.push([
      cx + rx * Math.cos(a) + wob(seed + i, amp),
      cy + ry * Math.sin(a) + wob(seed + i + 100, amp)
    ]);
  }
  return pts;
}

/** Arco di ellisse con angoli espliciti (radianti, y verso il basso). */
function arcPts(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  steps = 16,
  amp = 0,
  seed = 0
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = a0 + (a1 - a0) * (i / steps);
    pts.push([
      cx + rx * Math.cos(a) + wob(seed + i, amp),
      cy + ry * Math.sin(a) + wob(seed + i + 100, amp)
    ]);
  }
  return pts;
}

/** Spezzata con spigoli vivi (densificata: il renderer smussa sugli angoli). */
function poly(verts: Pt[], step = 4, amp = 0, seed = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < verts.length - 1; i += 1) {
    const [x0, y0] = verts[i];
    const [x1, y1] = verts[i + 1];
    const d = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(d / step));
    for (let j = 0; j < n; j += 1) {
      const t = j / n;
      pts.push([
        x0 + (x1 - x0) * t + wob(seed + pts.length, amp),
        y0 + (y1 - y0) * t + wob(seed + pts.length + 100, amp)
      ]);
    }
  }
  pts.push(verts[verts.length - 1]);
  return pts;
}

/** Petalo come ellisse, orientato lungo `angle` e spostato di `dist` dal centro. */
function petal(cx: number, cy: number, angle: number, length: number, width: number, dist: number): Pt[] {
  const base = ellipsePts(0, 0, length / 2, width / 2, 18);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return base.map(([x, y]) => {
    const px = x + dist;
    return [cx + px * c - y * s, cy + px * s + y * c];
  });
}

/* ------------------------------------------------------------------ */
/* Preset                                                              */
/* ------------------------------------------------------------------ */

function buildPresets(): AvatarPreset[] {
  // 1. Volto
  const volto: StrokePayload[] = [
    mkStroke("volto-head", ellipsePts(50, 52, 30, 33, 34, 0.6, 1)),
    curve("volto-hair", [[34, 34], [42, 26], [50, 30], [58, 26], [66, 34]], { amp: 0.5, seed: 5 }),
    curve("volto-eye-l", [[36, 47], [40, 51], [44, 47]], { width: 3 }),
    curve("volto-eye-r", [[56, 47], [60, 51], [64, 47]], { width: 3 }),
    mkStroke("volto-smile", spline([[38, 60], [50, 68], [62, 60]], 8, 0.5, 9), 3)
  ];

  // 2. Occhio
  const occhio: StrokePayload[] = [
    mkStroke("occhio-lid-up", arcPts(50, 50, 34, 20, Math.PI, Math.PI * 2, 18, 0.4, 1)),
    mkStroke("occhio-lid-down", arcPts(50, 50, 34, 20, 0, Math.PI, 18, 0.4, 21)),
    mkStroke("occhio-iris", ellipsePts(50, 50, 12, 12, 26, 0.5, 31), 3),
    mkStroke("occhio-pupil", ellipsePts(50, 50, 4, 4, 14), 4)
  ];

  // 3. Luna + scintille
  const luna: StrokePayload[] = [
    curve("luna-bordo", [[68, 14], [26, 20], [14, 50], [26, 80], [68, 86], [46, 50], [68, 14]], {
      amp: 0.7,
      seed: 3
    }),
    mkStroke("luna-spark-1", poly([[80, 22], [83, 29], [80, 36], [77, 29], [80, 22]], 2)),
    mkStroke("luna-spark-2", poly([[86, 46], [88, 51], [86, 56], [84, 51], [86, 46]], 2))
  ];

  // 4. Fiore
  const fioreStrokes: StrokePayload[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    fioreStrokes.push(mkStroke(`fiore-petal-${i}`, petal(50, 50, angle, 40, 20, 20)));
  }
  fioreStrokes.push(mkStroke("fiore-center", ellipsePts(50, 50, 9, 9, 20)));
  const fiore: StrokePayload[] = fioreStrokes;

  // 5. Foglia
  const foglia: StrokePayload[] = [
    curve("foglia-sx", [[50, 12], [30, 30], [26, 50], [30, 70], [50, 88]], { amp: 0.5, seed: 11 }),
    curve("foglia-dx", [[50, 88], [70, 70], [74, 50], [70, 30], [50, 12]], { amp: 0.5, seed: 12 }),
    curve("foglia-nervo", [[50, 14], [50, 50], [50, 86]], { width: 2.6 }),
    curve("foglia-vena-1", [[50, 34], [62, 40]], { width: 2.2 }),
    curve("foglia-vena-2", [[50, 50], [38, 56]], { width: 2.2 }),
    curve("foglia-vena-3", [[50, 66], [62, 72]], { width: 2.2 })
  ];

  // 6. Onda
  const ondaStrokes: StrokePayload[] = [];
  const bases = [34, 50, 66];
  bases.forEach((base, row) => {
    const pts: Pt[] = [];
    for (let x = 12; x <= 88; x += 3) {
      const y = base + 8 * Math.sin((x / 76) * Math.PI * 2 + row * 0.9);
      pts.push([x, y]);
    }
    ondaStrokes.push(mkStroke(`onda-${row}`, pts, 3));
  });
  const onda: StrokePayload[] = ondaStrokes;

  // 7. Montagna
  const montagna: StrokePayload[] = [
    mkStroke("montagna-vetta", poly([[10, 80], [38, 40], [50, 54], [64, 34], [90, 80]], 3, 0.4, 21)),
    mkStroke("montagna-terra", poly([[10, 80], [90, 80]], 4)),
    mkStroke("montagna-sole", ellipsePts(24, 28, 10, 10, 24, 0.4, 22))
  ];

  // 8. Spirale
  const spiralePts: Pt[] = [];
  for (let t = 0; t <= Math.PI * 5.2; t += 0.2) {
    const r = 2.2 * t;
    spiralePts.push([50 + r * Math.cos(t), 50 + r * Math.sin(t)]);
  }
  const spirale: StrokePayload[] = [mkStroke("spirale", spiralePts, 3.2)];

  return [
    { id: "volto", label: "Volto", strokes: volto },
    { id: "occhio", label: "Occhio", strokes: occhio },
    { id: "luna", label: "Luna", strokes: luna },
    { id: "fiore", label: "Fiore", strokes: fiore },
    { id: "foglia", label: "Foglia", strokes: foglia },
    { id: "onda", label: "Onda", strokes: onda },
    { id: "montagna", label: "Montagna", strokes: montagna },
    { id: "spirale", label: "Spirale", strokes: spirale }
  ];
}

export const avatarPresets: AvatarPreset[] = buildPresets();

export const CUSTOM_AVATAR_ID = "custom";

/** Id del preset di default (primo della lista). */
export const DEFAULT_AVATAR_ID = avatarPresets[0].id;

export function isAvatarPresetId(id: string | undefined): boolean {
  return Boolean(id) && avatarPresets.some((preset) => preset.id === id);
}

/**
 * Risolve i tratti da renderizzare per un avatar: preset per id, oppure i tratti
 * disegnati a mano (avatar "custom"). Ritorna null se non c'è nulla da disegnare.
 */
export function resolveAvatarStrokes(
  avatar?: string,
  avatarStrokes?: StrokePayload[]
): StrokePayload[] | null {
  if (avatar === CUSTOM_AVATAR_ID && avatarStrokes?.length) return avatarStrokes;
  const preset = avatarPresets.find((item) => item.id === avatar);
  if (preset) return preset.strokes;
  if (avatarStrokes?.length) return avatarStrokes;
  return null;
}

/** Iniziali di fallback dal nome (es. "Marta Rossi" -> "MR"). */
export function initialsFromName(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return initials || "?";
}

export { INK as AVATAR_INK };
