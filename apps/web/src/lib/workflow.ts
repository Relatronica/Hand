import type { Milestone, StudioModule } from "./types";

export const studioModules: StudioModule[] = [
  {
    id: "canvas-core",
    label: "Canvas Core",
    summary: "Gestione strumenti, livelli e registrazione stroke in tempo reale.",
    focus: ["Paper.js wrapper", "Zustand store", "Pointer events"]
  },
  {
    id: "session-safety",
    label: "Session Safety",
    summary: "Metriche e vincoli per garantire gesti autentici prima dell'upload.",
    focus: ["Timer minimo", "Variabilità stroke", "Digest Web Worker"]
  },
  {
    id: "sync-feed",
    label: "Sync & Feed",
    summary: "Persistenza offline, upload firmato e viewer con replay.",
    focus: ["IndexedDB sync", "WebAuthn", "Replay engine"]
  }
];

export const devMilestones: Milestone[] = [
  {
    id: "m1",
    title: "Bootstrap Next + UI scheletro",
    description:
      "Setup App Router, theming dark, cards informative e dati statici per il workflow.",
    status: "in-progress",
    tasks: ["Layout + hero", "Section cards", "Dati mock workflow"]
  },
  {
    id: "m2",
    title: "Recorder locale",
    description:
      "Implementare buffer stroke e replay offline con salvataggio temporaneo.",
    status: "planned",
    tasks: ["Recorder store", "Canvas events", "Preview raster"]
  },
  {
    id: "m3",
    title: "Sync + Upload firmato",
    description:
      "Integrare IndexedDB, code di upload e richiesta firma WebAuthn per commit sessione.",
    status: "planned",
    tasks: ["Modulo storage", "API mock", "UI stato upload"]
  }
];

