## Web App – Hand

### Obiettivo
Prototipo Next.js (App Router, TypeScript) con:
- Canvas creativo (Paper.js/Fabric.js) + registrazione stroke in tempo reale.
- Replay viewer e feed minimale.
- Auth email magic-link (Clerk/Supabase) – placeholder finché non integriamo provider definitivo.

### Struttura prevista
```
apps/web/
  src/
    app/             # route App Router
    components/
      canvas/
      feed/
    lib/
      stroke/
  public/
```

### Pacchetti chiave
- `next`, `react`, `zustand` per stato canvas.
- `fabric` o `paper` per strumenti.
- `zod`, `tanstack/react-query` per contratti e fetching.

### Prossimi passi
1. Inizializzare Next.js (non eseguito qui per assenza rete). ✅ ora c'è lo scheletro manuale.
2. Installare dipendenze (`pnpm install` o `npm install`) e avviare `pnpm dev`.
3. Definire modello `StrokeSession` (JSON schema condiviso).
4. Implementare canvas minimale con salvataggio locale.
5. Integrare API mock per postare e recuperare feed.

### Setup locale
```bash
cd apps/web
pnpm install      # oppure npm install / yarn install
pnpm dev          # http://localhost:3000
```

Se l'ambiente è offline, è comunque possibile proseguire sviluppando componenti e logica; l'installazione potrà essere eseguita appena disponibile la rete.

