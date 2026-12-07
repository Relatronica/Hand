import type { StrokePayload } from "@/lib/stroke/types";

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

function sampleStroke(
  id: string,
  color: string,
  width: number,
  coords: [number, number][]
): StrokePayload {
  return {
    id,
    tool: "pen",
    color,
    width,
    durationMs: Math.max(1, (coords.length - 1) * 18),
    points: coords.map(([x, y], index) => [x, y, 0.5, index * 18] as [number, number, number, number])
  };
}

function sinePoints(
  x0: number,
  x1: number,
  yBase: number,
  amplitude: number,
  cycles: number,
  steps: number
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    pts.push([x0 + (x1 - x0) * t, yBase + Math.sin(t * Math.PI * 2 * cycles) * amplitude]);
  }
  return pts;
}

function spiralPoints(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  turns: number,
  steps: number
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const r = r0 + (r1 - r0) * t;
    pts.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  return pts;
}

export const feedPreview = [
  {
    id: "post-1",
    author: "Marta R.",
    avatar: "MR",
    sessionDuration: "62s",
    strokes: 19,
    verified: true,
    drawing: [
      sampleStroke("d1-a", sampleInk, 2.4, [
        [40, 150],
        [95, 80],
        [150, 140],
        [210, 70],
        [265, 130]
      ]),
      sampleStroke("d1-b", sampleTeal, 1.8, [
        [60, 62],
        [240, 164]
      ])
    ] as StrokePayload[]
  },
  {
    id: "post-2",
    author: "Kazuo",
    avatar: "KZ",
    sessionDuration: "45s",
    strokes: 12,
    verified: true,
    drawing: [
      sampleStroke("d2-a", sampleTerracotta, 2.8, sinePoints(40, 270, 102, 48, 2, 72)),
      sampleStroke("d2-b", sampleInk, 1.6, [
        [40, 168],
        [270, 164]
      ])
    ] as StrokePayload[]
  },
  {
    id: "post-3",
    author: "Sofi",
    avatar: "SF",
    sessionDuration: "33s",
    strokes: 8,
    verified: true,
    drawing: [
      sampleStroke("d3-a", sampleAmber, 2.4, spiralPoints(150, 105, 6, 72, 3, 120)),
      sampleStroke("d3-b", sampleTeal, 2, spiralPoints(150, 105, 4, 18, 1, 36))
    ] as StrokePayload[]
  }
];

export const reflectionCurrent = {
  question: "Quando è stata l'ultima volta che hai fatto una cosa lenta, apposta?",
  subtitle:
    "Rispondi con un disegno, non con un commento. Le risposte si leggono insieme, una accanto all'altra.",
  timeLeft: "3 giorni rimasti"
};

export const reflectionAnswers = [
  {
    id: "refl-1",
    author: "Marta R.",
    avatar: "MR",
    time: "2h fa",
    drawing: [
      sampleStroke("refl-1-a", sampleAmber, 2.4, spiralPoints(150, 105, 6, 72, 3, 120))
    ] as StrokePayload[]
  },
  {
    id: "refl-2",
    author: "Kazuo",
    avatar: "KZ",
    time: "5h fa",
    drawing: [
      sampleStroke("refl-2-a", sampleTerracotta, 2.8, sinePoints(40, 270, 102, 48, 2, 72))
    ] as StrokePayload[]
  },
  {
    id: "refl-3",
    author: "Sofi",
    avatar: "SF",
    time: "ieri",
    drawing: [
      sampleStroke("refl-3-a", sampleInk, 2.2, [
        [40, 150],
        [90, 80],
        [140, 150],
        [190, 80],
        [240, 150]
      ]),
      sampleStroke("refl-3-b", sampleTeal, 1.6, [
        [55, 60],
        [235, 160]
      ])
    ] as StrokePayload[]
  },
  {
    id: "refl-4",
    author: "Lena",
    avatar: "LN",
    time: "ieri",
    drawing: [
      sampleStroke("refl-4-a", sampleTeal, 2.2, spiralPoints(150, 105, 60, 62, 1, 48))
    ] as StrokePayload[]
  },
  {
    id: "refl-5",
    author: "Ali",
    avatar: "AL",
    time: "2 giorni fa",
    drawing: [
      sampleStroke("refl-5-a", sampleInk, 1.8, sinePoints(40, 270, 80, 30, 1, 60)),
      sampleStroke("refl-5-b", sampleAmber, 2, sinePoints(40, 270, 140, 30, 1, 60))
    ] as StrokePayload[]
  },
  {
    id: "refl-6",
    author: "Nadia",
    avatar: "ND",
    time: "3 giorni fa",
    drawing: [
      sampleStroke("refl-6-a", sampleTerracotta, 2.6, sinePoints(40, 270, 105, 55, 3, 90))
    ] as StrokePayload[]
  }
];

export const exploreGestures = [
  {
    id: "gesto-1",
    author: "Elena",
    avatar: "EL",
    meta: "128 ammirati",
    drawing: [
      sampleStroke("gesto-1-a", sampleInk, 2.4, [
        [40, 160],
        [90, 90],
        [130, 140],
        [180, 70],
        [230, 150],
        [270, 120]
      ])
    ] as StrokePayload[]
  },
  {
    id: "gesto-2",
    author: "Marco",
    avatar: "MR",
    meta: "3 stanze",
    drawing: [
      sampleStroke("gesto-2-a", sampleTerracotta, 2, sinePoints(40, 270, 70, 22, 3, 72)),
      sampleStroke("gesto-2-b", sampleInk, 1.8, sinePoints(40, 270, 105, 22, 3, 72)),
      sampleStroke("gesto-2-c", sampleTeal, 2, sinePoints(40, 270, 140, 22, 3, 72))
    ] as StrokePayload[]
  },
  {
    id: "gesto-3",
    author: "Yuki",
    avatar: "YK",
    meta: "94 ammirati",
    drawing: [
      sampleStroke("gesto-3-a", sampleTeal, 2.2, spiralPoints(150, 105, 70, 72, 1, 60))
    ] as StrokePayload[]
  },
  {
    id: "gesto-4",
    author: "Idris",
    avatar: "ID",
    meta: "gioco di assi",
    drawing: [
      sampleStroke("gesto-4-a", sampleInk, 1.8, [
        [40, 105],
        [260, 105]
      ]),
      sampleStroke("gesto-4-b", sampleAmber, 1.8, [
        [150, 40],
        [150, 170]
      ]),
      sampleStroke("gesto-4-c", sampleTeal, 1.8, [
        [70, 50],
        [230, 160]
      ])
    ] as StrokePayload[]
  },
  {
    id: "gesto-5",
    author: "Chiara",
    avatar: "CH",
    meta: "45 ammirati",
    drawing: [
      sampleStroke("gesto-5-a", sampleInk, 2.2, [
        [40, 150],
        [90, 80],
        [140, 150],
        [190, 80],
        [240, 150]
      ])
    ] as StrokePayload[]
  },
  {
    id: "gesto-6",
    author: "Tomas",
    avatar: "TM",
    meta: "nuovo",
    drawing: [
      sampleStroke("gesto-6-a", sampleAmber, 2.4, spiralPoints(150, 105, 8, 55, 2, 80)),
      sampleStroke("gesto-6-b", sampleTerracotta, 2, spiralPoints(150, 105, 10, 25, 1, 40))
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

