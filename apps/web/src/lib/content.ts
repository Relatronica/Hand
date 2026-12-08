import type { StrokePayload, ToolType } from "@/lib/stroke/types";

export const heroMantra = [
  "La linea è la prova.",
  "Il valore è nel gesto, non nel risultato.",
  "Disegnare tra umani, con regole verificabili."
];

export const ritualSteps = [
  {
    title: "Registro",
    description: "Il canvas cattura pressione, ritmo e pause in tempo reale.",
    accent: "stroke"
  },
  {
    title: "Riascolto",
    description: "Replay vettoriale mostra il gesto come se fossi lì.",
    accent: "replay"
  },
  {
    title: "Sigillo",
    description: "Digest e firma Web Crypto generano il certificato.",
    accent: "seal"
  },
  {
    title: "Invio",
    description: "Il backend valida, accoda e notifica i custodi.",
    accent: "queue"
  }
];

export const signalMetrics = [
  { label: "Var. pressione", value: "0.62", hint: "umano" },
  { label: "Tempo sessione", value: "48s", hint: "rituale" },
  { label: "Stroke unici", value: "16", hint: "coerenza" }
];

export const challengeCurrent = {
  title: "Prompt · Costellazioni Interiori",
  timeLeft: "18h",
  description: "Disegna una costellazione scritta a mano che rappresenti una memoria.",
  reward: "Badge Custode · invito jam privata"
};

const sampleInk = "#1c1917";
const sampleTerracotta = "#b85c38";
const sampleTeal = "#2f6f7c";
const sampleAmber = "#c98a2b";
const sampleGrey = "#8a8178";

/** Punto in coordinate del "foglio" dei sample (viewBox ~ 640×190). */
type Pt = [number, number];

/**
 * Rumore deterministico (stesso output su server e client): aggiunge al tratto
 * un'imperfezione "a mano" senza introdurre disallineamenti di idratazione.
 */
function wobble(seed: number, amp: number): number {
  if (!amp) return 0;
  const s = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 2 * amp;
}

/** Converte una lista di punti in uno StrokePayload con pressione e tempi plausibili. */
function stroke(
  id: string,
  color: string,
  width: number,
  points: Pt[],
  tool: ToolType = "pen"
): StrokePayload {
  return {
    id,
    tool,
    color,
    width,
    durationMs: Math.max(1, (points.length - 1) * 18),
    points: points.map(([x, y], index) => [x, y, 0.5, index * 18] as [number, number, number, number])
  };
}

/** Campiona una spline Catmull-Rom passante per i punti di controllo: curve organiche. */
function spline(control: Pt[], samplesPerSeg = 10, amp = 0, seed = 0): Pt[] {
  if (control.length < 2) return control;
  const n = control.length;
  const at = (i: number): Pt => (i < 0 ? control[0] : i >= n ? control[n - 1] : control[i]);
  const pts: Pt[] = [];
  let k = 0;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let s = 0; s < samplesPerSeg; s += 1) {
      const t = s / samplesPerSeg;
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
      pts.push([x + wobble(seed + k * 1.7, amp), y + wobble(seed + k * 2.3 + 91, amp)]);
      k += 1;
    }
  }
  const last = control[n - 1];
  pts.push([last[0], last[1]]);
  return pts;
}

/** Tratto curvo definito da pochi punti di controllo (scorciatoia per le scene). */
function curve(
  id: string,
  color: string,
  width: number,
  control: Pt[],
  opts: { samples?: number; amp?: number; seed?: number; tool?: ToolType } = {}
): StrokePayload {
  return stroke(
    id,
    color,
    width,
    spline(control, opts.samples ?? 10, opts.amp ?? 0, opts.seed ?? 0),
    opts.tool
  );
}

/** Arco campionato: per soli, tazze, teste e ogni curva. */
function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  steps = 26,
  amp = 0,
  seed = 0
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push([
      cx + Math.cos(a) * rx + wobble(seed + i, amp),
      cy + Math.sin(a) * ry + wobble(seed + i + 40, amp)
    ]);
  }
  return pts;
}

function ellipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 30,
  amp = 0,
  seed = 0
): Pt[] {
  return arcPoints(cx, cy, rx, ry, 0, Math.PI * 2, steps, amp, seed);
}

/** Foglia "a mandorla": due archi simmetrici, ruotata e traslata attorno al picciolo. */
function leaf(cx: number, cy: number, angle: number, length: number, width: number, seed = 0): Pt[] {
  const steps = 12;
  const local: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    local.push([t * length, Math.sin(t * Math.PI) * width]);
  }
  for (let i = steps - 1; i >= 1; i -= 1) {
    const t = i / steps;
    local.push([t * length, -Math.sin(t * Math.PI) * width]);
  }
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return local.map(([x, y], i) => [
    cx + x * c - y * s + wobble(seed + i, 0.5),
    cy + x * s + y * c + wobble(seed + i + 30, 0.5)
  ]);
}

/** Corolla di petali disposti a raggiera attorno a un centro. */
function petals(
  idPrefix: string,
  color: string,
  cx: number,
  cy: number,
  count: number,
  length: number,
  width: number,
  seed = 0
): StrokePayload[] {
  const out: StrokePayload[] = [];
  for (let k = 0; k < count; k += 1) {
    out.push(
      stroke(
        `${idPrefix}-${k}`,
        color,
        2,
        leaf(cx, cy, (k / count) * Math.PI * 2, length, width, seed + k * 7)
      )
    );
  }
  return out;
}

/** Griglia di finestre rettangolari (skyline). */
function windows(
  idPrefix: string,
  color: string,
  x0: number,
  y0: number,
  cols: number,
  rows: number,
  w: number,
  h: number,
  gapX = 6,
  gapY = 8
): StrokePayload[] {
  const out: StrokePayload[] = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const x = x0 + c * (w + gapX);
      const y = y0 + r * (h + gapY);
      out.push(
        stroke(
          `${idPrefix}-${c}-${r}`,
          color,
          1,
          densify(
            [
              [x, y],
              [x + w, y],
              [x + w, y + h],
              [x, y + h],
              [x, y]
            ],
            4
          )
        )
      );
    }
  }
  return out;
}

/**
 * Densifica una spezzata con punti ravvicinati: il renderer smussa gli angoli
 * con curve sui punti medi, quindi servono segmenti corti per tenerli vivi.
 */
function densify(vertices: Pt[], step = 10): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < vertices.length - 1; i += 1) {
    const [ax, ay] = vertices[i];
    const [bx, by] = vertices[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
    for (let s = 0; s < n; s += 1) {
      const t = s / n;
      pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  }
  const last = vertices[vertices.length - 1];
  pts.push([last[0], last[1]]);
  return pts;
}

/** Onda sinusoidale: usata per onde e acqua. */
function sinePoints(
  x0: number,
  x1: number,
  yBase: number,
  amplitude: number,
  cycles: number,
  steps: number
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    pts.push([x0 + (x1 - x0) * t, yBase + Math.sin(t * Math.PI * 2 * cycles) * amplitude]);
  }
  return pts;
}

export const feedPreview = [
  {
    id: "post-1",
    author: "Marta R.",
    avatar: "luna",
    sessionDuration: "71s",
    strokes: 10,
    verified: true,
    // Paesaggio: due creste di montagna, sole al tramonto, uccelli e riflessi sull'acqua.
    drawing: [
      curve(
        "d1-a",
        sampleTeal,
        1.8,
        [
          [10, 122],
          [110, 72],
          [210, 112],
          [300, 56],
          [400, 108],
          [500, 68],
          [632, 120]
        ],
        { samples: 8, amp: 0.8, seed: 3 }
      ),
      curve(
        "d1-b",
        sampleInk,
        2.4,
        [
          [10, 152],
          [150, 96],
          [262, 142],
          [382, 86],
          [520, 148],
          [632, 122]
        ],
        { samples: 8, amp: 0.7, seed: 7 }
      ),
      curve(
        "d1-c",
        sampleInk,
        1.3,
        [
          [8, 151],
          [200, 152],
          [420, 150],
          [634, 151]
        ],
        { samples: 6, amp: 0.5, seed: 11 }
      ),
      stroke("d1-d", sampleTerracotta, 2.6, ellipse(474, 62, 24, 24, 30, 0.6, 17)),
      curve(
        "d1-e",
        sampleTeal,
        1.3,
        [
          [410, 160],
          [470, 161],
          [530, 159]
        ],
        { samples: 5, amp: 0.6, seed: 21 }
      ),
      curve(
        "d1-f",
        sampleTeal,
        1.3,
        [
          [432, 167],
          [474, 168],
          [516, 166]
        ],
        { samples: 5, amp: 0.6, seed: 25 }
      ),
      curve(
        "d1-g",
        sampleTeal,
        1.2,
        [
          [452, 174],
          [474, 175],
          [498, 173]
        ],
        { samples: 4, amp: 0.5, seed: 29 }
      ),
      curve(
        "d1-h",
        sampleInk,
        1.5,
        [
          [148, 54],
          [156, 46],
          [164, 54]
        ],
        { samples: 5, amp: 0.4, seed: 31 }
      ),
      curve(
        "d1-i",
        sampleInk,
        1.5,
        [
          [186, 44],
          [194, 36],
          [202, 44]
        ],
        { samples: 5, amp: 0.4, seed: 35 }
      ),
      curve(
        "d1-j",
        sampleInk,
        1.4,
        [
          [214, 58],
          [221, 51],
          [228, 58]
        ],
        { samples: 5, amp: 0.4, seed: 39 }
      )
    ] as StrokePayload[]
  },
  {
    id: "post-2",
    author: "Kazuo",
    avatar: "occhio",
    sessionDuration: "94s",
    strokes: 18,
    verified: true,
    // Ritratto a linea: volto di fronte con capelli, occhi, naso, bocca e spalle.
    drawing: [
      stroke("d2-a", sampleInk, 2.4, ellipse(300, 104, 64, 84, 40, 0.7, 5)),
      curve(
        "d2-b",
        sampleInk,
        2.2,
        [
          [236, 84],
          [238, 52],
          [266, 32],
          [300, 28],
          [334, 32],
          [362, 54],
          [364, 86]
        ],
        { samples: 8, amp: 0.8, seed: 9 }
      ),
      curve(
        "d2-c",
        sampleInk,
        1.8,
        [
          [248, 66],
          [262, 44],
          [300, 40],
          [338, 44],
          [352, 66]
        ],
        { samples: 8, amp: 0.7, seed: 13 }
      ),
      curve(
        "d2-d",
        sampleInk,
        1.6,
        [
          [236, 86],
          [226, 104],
          [230, 126]
        ],
        { samples: 6, amp: 0.6, seed: 17 }
      ),
      curve(
        "d2-e",
        sampleInk,
        1.6,
        [
          [364, 86],
          [374, 104],
          [370, 126]
        ],
        { samples: 6, amp: 0.6, seed: 19 }
      ),
      curve(
        "d2-f",
        sampleInk,
        1.8,
        [
          [258, 86],
          [276, 80],
          [294, 86]
        ],
        { samples: 6, amp: 0.5, seed: 23 }
      ),
      curve(
        "d2-g",
        sampleInk,
        1.8,
        [
          [306, 86],
          [324, 80],
          [342, 86]
        ],
        { samples: 6, amp: 0.5, seed: 27 }
      ),
      curve(
        "d2-h",
        sampleInk,
        1.6,
        [
          [258, 98],
          [276, 92],
          [294, 98]
        ],
        { samples: 6, amp: 0.4, seed: 31 }
      ),
      curve(
        "d2-i",
        sampleInk,
        1.6,
        [
          [258, 98],
          [276, 104],
          [294, 98]
        ],
        { samples: 6, amp: 0.4, seed: 35 }
      ),
      stroke("d2-j", sampleInk, 1.4, ellipse(276, 98, 4, 4, 12, 0.3, 39)),
      curve(
        "d2-k",
        sampleInk,
        1.6,
        [
          [306, 98],
          [324, 92],
          [342, 98]
        ],
        { samples: 6, amp: 0.4, seed: 41 }
      ),
      curve(
        "d2-l",
        sampleInk,
        1.6,
        [
          [306, 98],
          [324, 104],
          [342, 98]
        ],
        { samples: 6, amp: 0.4, seed: 45 }
      ),
      stroke("d2-m", sampleInk, 1.4, ellipse(324, 98, 4, 4, 12, 0.3, 49)),
      curve(
        "d2-n",
        sampleInk,
        1.6,
        [
          [302, 100],
          [308, 116],
          [298, 124],
          [306, 126]
        ],
        { samples: 6, amp: 0.4, seed: 53 }
      ),
      curve(
        "d2-o",
        sampleInk,
        1.8,
        [
          [276, 140],
          [300, 150],
          [324, 140]
        ],
        { samples: 8, amp: 0.5, seed: 57 }
      ),
      curve("d2-p", sampleTeal, 2, [[268, 182], [262, 196]], { samples: 4 }),
      curve("d2-q", sampleTeal, 2, [[332, 182], [338, 196]], { samples: 4 }),
      curve(
        "d2-r",
        sampleTeal,
        2.2,
        [
          [204, 206],
          [300, 190],
          [396, 206]
        ],
        { samples: 8, amp: 0.6, seed: 61 }
      )
    ] as StrokePayload[]
  },
  {
    id: "post-3",
    author: "Sofi",
    avatar: "fiore",
    sessionDuration: "83s",
    strokes: 15,
    verified: true,
    // Botanica: pianta in vaso di terracotta con fusto, foglie e fiorellino in cima.
    drawing: [
      curve("d3-a", sampleTerracotta, 2.4, [[252, 122], [262, 182]], { samples: 4 }),
      curve("d3-b", sampleTerracotta, 2.4, [[348, 122], [338, 182]], { samples: 4 }),
      curve("d3-c", sampleTerracotta, 2.4, [[262, 182], [338, 182]], { samples: 4 }),
      curve("d3-d", sampleTerracotta, 2.4, [[246, 116], [354, 116]], { samples: 4 }),
      curve("d3-e", sampleTerracotta, 2.4, [[252, 122], [348, 122]], { samples: 4 }),
      curve(
        "d3-f",
        sampleTeal,
        1.8,
        [
          [300, 120],
          [294, 92],
          [300, 62],
          [292, 34]
        ],
        { samples: 6, amp: 0.6, seed: 3 }
      ),
      curve(
        "d3-g",
        sampleTeal,
        1.6,
        [
          [298, 88],
          [330, 66],
          [346, 44]
        ],
        { samples: 6, amp: 0.6, seed: 7 }
      ),
      curve(
        "d3-h",
        sampleTeal,
        1.6,
        [
          [298, 74],
          [266, 56],
          [254, 36]
        ],
        { samples: 6, amp: 0.6, seed: 11 }
      ),
      stroke("d3-i", sampleTeal, 1.8, leaf(302, 84, -Math.PI * 0.18, 42, 12, 15)),
      stroke("d3-j", sampleTeal, 1.8, leaf(300, 66, Math.PI * 1.12, 40, 12, 19)),
      stroke("d3-k", sampleTeal, 1.8, leaf(332, 66, Math.PI * 0.75, 38, 11, 23)),
      stroke("d3-l", sampleTeal, 1.6, leaf(258, 58, Math.PI * 1.28, 34, 10, 27)),
      stroke("d3-m", sampleTeal, 1.6, leaf(296, 44, Math.PI * 1.05, 32, 10, 31)),
      stroke("d3-n", sampleTeal, 1.6, leaf(340, 48, Math.PI * 0.62, 30, 9, 35)),
      stroke("d3-o", sampleAmber, 2, ellipse(292, 30, 7, 7, 14, 0.4, 39))
    ] as StrokePayload[]
  }
];

export const reflectionCurrent = {
  id: "refl-2026-w49",
  question: "Quando è stata l'ultima volta che hai fatto una cosa lenta, apposta?",
  subtitle:
    "Rispondi con un disegno, non con un commento. Le risposte si leggono insieme, una accanto all'altra.",
  timeLeft: "3 giorni rimasti",
  period: "Questa settimana"
};

export const reflectionArchive = [
  {
    id: "refl-2026-w48",
    question: "Che forma ha la tua attenzione quando è intera?",
    period: "Settimana scorsa"
  },
  {
    id: "refl-2026-w47",
    question: "Disegna una cosa che hai imparato per caso.",
    period: "Due settimane fa"
  },
  {
    id: "refl-2026-w46",
    question: "Qual è il tuo gesto più piccolo, e più tuo?",
    period: "Tre settimane fa"
  }
];

export const reflectionAnswers = [
  {
    id: "refl-1",
    author: "Marta R.",
    avatar: "luna",
    time: "2h fa",
    // Botanica: un fiore con stelo, foglie e petali a raggiera.
    drawing: [
      curve(
        "refl-1-a",
        sampleTeal,
        1.8,
        [
          [300, 186],
          [296, 140],
          [300, 104],
          [298, 84]
        ],
        { samples: 6, amp: 0.6, seed: 3 }
      ),
      stroke("refl-1-b", sampleTeal, 1.6, leaf(300, 150, Math.PI * 0.82, 42, 12, 7)),
      stroke("refl-1-c", sampleTeal, 1.6, leaf(298, 128, Math.PI * 1.16, 40, 11, 11)),
      ...petals("refl-1-p", sampleTerracotta, 298, 78, 8, 34, 11, 15),
      stroke("refl-1-d", sampleAmber, 2, ellipse(298, 78, 9, 9, 16, 0.4, 23))
    ] as StrokePayload[]
  },
  {
    id: "refl-2",
    author: "Kazuo",
    avatar: "occhio",
    time: "5h fa",
    // Paesaggio: colline, sole e un albero in primo piano.
    drawing: [
      stroke("refl-2-a", sampleTerracotta, 2.4, ellipse(486, 68, 22, 22, 28, 0.5, 3)),
      curve(
        "refl-2-b",
        sampleTeal,
        2,
        [
          [10, 150],
          [160, 104],
          [320, 142],
          [486, 96],
          [630, 142]
        ],
        { samples: 8, amp: 0.6, seed: 7 }
      ),
      curve(
        "refl-2-c",
        sampleInk,
        1.4,
        [
          [10, 150],
          [200, 151],
          [420, 149],
          [630, 150]
        ],
        { samples: 6, amp: 0.5, seed: 11 }
      ),
      curve(
        "refl-2-d",
        sampleInk,
        2.2,
        [
          [184, 150],
          [188, 120],
          [186, 104]
        ],
        { samples: 4 }
      ),
      curve("refl-2-e", sampleInk, 1.8, [[186, 124], [172, 110]], { samples: 3 }),
      curve("refl-2-f", sampleInk, 1.8, [[187, 118], [202, 104]], { samples: 3 }),
      stroke("refl-2-g", sampleInk, 2, ellipse(186, 92, 34, 26, 26, 0.7, 15))
    ] as StrokePayload[]
  },
  {
    id: "refl-3",
    author: "Sofi",
    avatar: "fiore",
    time: "ieri",
    // Natura morta: una tazza fumante sul piattino.
    drawing: [
      stroke("refl-3-a", sampleInk, 2.2, ellipse(298, 122, 62, 13, 26, 0.5, 3)),
      curve(
        "refl-3-b",
        sampleInk,
        2.2,
        [
          [236, 122],
          [240, 154],
          [298, 172],
          [356, 154],
          [360, 122]
        ],
        { samples: 8, amp: 0.5, seed: 7 }
      ),
      stroke("refl-3-c", sampleInk, 2, arcPoints(372, 140, 22, 26, -Math.PI * 0.55, Math.PI * 0.55, 20, 0.4, 11)),
      stroke("refl-3-d", sampleInk, 1.8, ellipse(298, 176, 74, 12, 26, 0.4, 15)),
      curve(
        "refl-3-e",
        sampleTeal,
        1.6,
        [
          [272, 104],
          [264, 82],
          [280, 62],
          [270, 40]
        ],
        { samples: 8, amp: 0.8, seed: 19 }
      ),
      curve(
        "refl-3-f",
        sampleTeal,
        1.6,
        [
          [318, 104],
          [328, 82],
          [312, 62],
          [322, 40]
        ],
        { samples: 8, amp: 0.8, seed: 23 }
      )
    ] as StrokePayload[]
  },
  {
    id: "refl-4",
    author: "Lena",
    avatar: "volto",
    time: "ieri",
    // Ritratto: volto di fronte con capelli lunghi.
    drawing: [
      stroke("refl-4-a", sampleInk, 2.3, ellipse(300, 106, 58, 78, 36, 0.6, 3)),
      curve(
        "refl-4-b",
        sampleInk,
        2.2,
        [
          [244, 96],
          [232, 64],
          [260, 34],
          [300, 28],
          [342, 34],
          [370, 66],
          [356, 96]
        ],
        { samples: 8, amp: 0.8, seed: 7 }
      ),
      curve(
        "refl-4-c",
        sampleInk,
        1.8,
        [
          [240, 100],
          [230, 140],
          [246, 176]
        ],
        { samples: 6, amp: 0.7, seed: 11 }
      ),
      curve(
        "refl-4-d",
        sampleInk,
        1.8,
        [
          [360, 100],
          [370, 140],
          [354, 176]
        ],
        { samples: 6, amp: 0.7, seed: 15 }
      ),
      curve(
        "refl-4-e",
        sampleInk,
        1.6,
        [
          [262, 100],
          [278, 94],
          [294, 100]
        ],
        { samples: 6, amp: 0.4, seed: 19 }
      ),
      curve(
        "refl-4-f",
        sampleInk,
        1.6,
        [
          [262, 100],
          [278, 106],
          [294, 100]
        ],
        { samples: 6, amp: 0.4, seed: 23 }
      ),
      curve(
        "refl-4-g",
        sampleInk,
        1.6,
        [
          [306, 100],
          [322, 94],
          [338, 100]
        ],
        { samples: 6, amp: 0.4, seed: 27 }
      ),
      curve(
        "refl-4-h",
        sampleInk,
        1.6,
        [
          [306, 100],
          [322, 106],
          [338, 100]
        ],
        { samples: 6, amp: 0.4, seed: 31 }
      ),
      curve(
        "refl-4-i",
        sampleInk,
        1.4,
        [
          [302, 104],
          [306, 118],
          [298, 124]
        ],
        { samples: 5, amp: 0.4, seed: 35 }
      ),
      curve(
        "refl-4-j",
        sampleTerracotta,
        1.8,
        [
          [280, 142],
          [300, 151],
          [320, 142]
        ],
        { samples: 8, amp: 0.5, seed: 39 }
      )
    ] as StrokePayload[]
  },
  {
    id: "refl-5",
    author: "Ali",
    avatar: "spirale",
    time: "2 giorni fa",
    // Scena urbana: skyline con finestre illuminate e luna.
    drawing: [
      stroke("refl-5-a", sampleInk, 1.8, densify([[70, 176], [70, 112], [112, 112], [112, 176], [70, 176]])),
      stroke("refl-5-b", sampleInk, 1.8, densify([[122, 176], [122, 84], [164, 84], [164, 176], [122, 176]])),
      stroke("refl-5-c", sampleInk, 1.8, densify([[174, 176], [174, 124], [216, 124], [216, 176], [174, 176]])),
      stroke("refl-5-d", sampleInk, 1.8, densify([[226, 176], [226, 64], [268, 64], [268, 176], [226, 176]])),
      stroke("refl-5-e", sampleInk, 1.8, densify([[278, 176], [278, 98], [330, 98], [330, 176], [278, 176]])),
      stroke("refl-5-f", sampleInk, 1.8, densify([[278, 98], [304, 72], [330, 98]], 6)),
      stroke("refl-5-g", sampleInk, 1.8, densify([[340, 176], [340, 128], [382, 128], [382, 176], [340, 176]])),
      stroke("refl-5-h", sampleInk, 1.8, densify([[392, 176], [392, 92], [434, 92], [434, 176], [392, 176]])),
      stroke("refl-5-i", sampleInk, 1.8, densify([[444, 176], [444, 140], [486, 140], [486, 176], [444, 176]])),
      stroke("refl-5-j", sampleInk, 1.8, densify([[496, 176], [496, 74], [548, 74], [548, 176], [496, 176]])),
      stroke("refl-5-ground", sampleInk, 2, [[20, 176], [620, 176]]),
      stroke("refl-5-moon", sampleAmber, 2, ellipse(566, 52, 16, 16, 24, 0.4, 3)),
      ...windows("refl-5-w1", sampleGrey, 126, 92, 3, 4, 8, 10, 6, 8),
      ...windows("refl-5-w2", sampleGrey, 396, 100, 3, 4, 8, 10, 6, 8)
    ] as StrokePayload[]
  },
  {
    id: "refl-6",
    author: "Nadia",
    avatar: "onda",
    time: "3 giorni fa",
    // Astratto/organico: onde fluide sovrapposte.
    drawing: [
      stroke("refl-6-a", sampleTeal, 2, sinePoints(20, 620, 66, 24, 1.5, 70)),
      stroke("refl-6-b", sampleInk, 1.8, sinePoints(20, 620, 98, 30, 1.5, 70)),
      stroke("refl-6-c", sampleTerracotta, 1.6, sinePoints(20, 620, 128, 22, 1.5, 70)),
      stroke("refl-6-d", sampleAmber, 1.6, sinePoints(20, 620, 156, 16, 1.5, 70))
    ] as StrokePayload[]
  }
];

export const profileHighlights = {
  name: "Marta Rossi",
  role: "Custode · Autrice",
  bio: "Calligrafa itinerante, colleziono imperfezioni e lettere sospese.",
  stats: [
    { label: "Sessioni", value: 128 },
    { label: "Custodie", value: 34 },
    { label: "Challenge vinte", value: 6 }
  ],
  tools: ["Penna diaspora", "Marker aurora", "Carta l00"],
  badges: ["Custode", "Jam Host", "Prima ora"]
};

export const chatConversations = [
  {
    id: "conv-1",
    title: "Jam · Costellazioni",
    lastSnippet: "Nuovo gesto da Marta",
    time: "12:41",
    unread: 2,
    verified: true
  },
  {
    id: "conv-2",
    title: "Custodi · turno notte",
    lastSnippet: "Kazuo: replay ok",
    time: "11:10",
    unread: 0,
    verified: true
  },
  {
    id: "conv-3",
    title: "DM · Sofi",
    lastSnippet: "emoji calligrafica",
    time: "09:03",
    unread: 1,
    verified: false
  }
];

export const chatSeedMessages = [
  {
    id: "msg-1",
    author: "Marta R.",
    role: "Custode",
    content: "Ho appena firmato una nuova costellazione",
    duration: "62s",
    strokes: 19,
    time: "12:39"
  },
  {
    id: "msg-2",
    author: "Kazuo",
    role: "Jam Host",
    content: "Replay approvato, texture umanissima.",
    duration: "45s",
    strokes: 12,
    time: "12:40"
  }
];

