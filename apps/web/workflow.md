## Frontend Workflow – Hand

### 1. Onboarding → Studio
- Splash manifesto ➜ CTA “entra nello studio”.
- Check dispositivi supportati (pointer events, pen, touch); fallback a modalità “viewer” se non scrivi.
- Se non autenticato: magic link/email code inline, niente page reload.
- Al primo accesso scarichiamo preset strumenti (palette, brush) e creiamo `StrokeSessionDraft`.

### 2. Sessione di Creazione
**Canvas Module (`components/canvas`)**
- Wrapper WebGL (Paper.js) con livelli: background, stroke attivo, overlay guide.
- Stato globale in `zustand`: `tool`, `color`, `pressure`, `strokes[]`.
- Ogni stroke è registrato via pointer events → `lib/stroke/recorder.ts`.

**Recorder Pipeline**
1. `pointerdown` → apre nuovo `StrokeSegment` con `startTimestamp`.
2. `pointermove` → push `(x, y, pressure, tilt, velocity, t)` in un `Float32Array`.
3. `pointerup` → chiude il segmento, calcola bounding box, durata.
4. Digest in background Web Worker → genera preview raster + hash incremental.

**Safety Gates**
- Session timer minimo (es. ≥10s) prima di poter pubblicare.
- Validazione che i dati raw superino soglie di variabilità (per scoraggiare immagini statiche importate via clipboard).

### 3. Pre-pubblicazione
- Mostriamo replay veloce; l’utente può tagliare gli ultimi stroke.
- Generiamo metadati:
  - `sessionId`, `userId`, `deviceId`
  - `strokeHash` (SHA-256 dei buffer), `rasterHash`
  - `stats`: durata, velocità media, pause, pressione media
- Banner di conferma con reminder policy “solo umano”.

### 4. Upload sicuro
- Payload inviato a `/api/strokes/commit` con:
  ```json
  {
    "session": { ... },
    "strokes": "base64 Float32Array",
    "raster": "webp",
    "signature": "WebAuthn assertion"
  }
  ```
- In parallelo, salviamo bozza offline (IndexedDB) in caso di failure rete.

### 5. Feed & Replay
- Click su post → viewer che riproduce `StrokeSegment` via requestAnimationFrame usando i dati salvati.
- Badge “sessione verificata” se i metadati passano validazione server/ML.
- Possibilità di lasciare note scritte a mano su un layer separato (fase futura).

### Component Breakdown
- `app/(studio)/page.tsx`: orchestration, carica Canvas + pannelli strumenti.
- `components/canvas/Toolbox.tsx`: selezione strumenti, palette, metriche live.
- `components/canvas/SessionStats.tsx`: mostra durata, varietà gesto.
- `components/feed/PostCard.tsx`: anteprima raster + indicatori autenticità.
- `lib/stroke/recorder.ts`: registra dati raw.
- `lib/stroke/exporter.ts`: comprime + firma.
- `lib/api/client.ts`: wrapper `fetch` con retry+queue offline.

### Dev Milestones
1. Setup Next.js + Zustand + Paper.js, creare `StrokeSessionDraft`.
2. Implementare recorder + replay locale (nessuna API).
3. Aggiungere salvataggio IndexedDB + sincronizzazione simulata.
4. Integrare autenticazione e upload firmato.
5. Hardening: metriche di variabilità, guard rails UI, viewer feed.


