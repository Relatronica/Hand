# Lineografo

"La linea è la prova." — The line is the proof.

Lineografo (formerly "Hand") is a social space where every mark is drawn by a human
hand, inside the app itself. There is no upload path: a piece of content exists only
as the recorded gesture that produced it. The point is not to celebrate finished
pictures, but to keep visible the time, the rhythm and the imperfection behind each
stroke.

The project is a working prototype: the drawing experience, the finite feed, the
personal notebook, the collective reflections and the shared rooms are all wired up
and runnable. Storage is intentionally local and light (see [Status](#status)).

## The rules

These are operational rules, not values to agree with. They are the conditions under
which a mark can be called human, and they are meant to be checked on every piece of
content.

1. Real gestures only — content is born from a gesture recorded in the canvas. No
   upload, no imported files.
2. The error stays visible — jitter and missteps are not corrected; they are part of
   the mark.
3. The process is open — duration, rhythm and dynamics travel with the content and
   stay readable.
4. Verifiable, not declared — every session is signed and checkable. Trust is not
   requested, it is shown.
5. Technology serves the gesture — algorithms only confirm that a hand was there;
   they never produce the content.
6. Rights stay with the author — the author keeps ownership and decides what can be
   downloaded or reused.
7. Time matters — the interface rewards deliberate sessions, not mass production.

The same list lives inside the app in the "Manifesto" and "Come funziona" views.

## Features

- **Canvas overlay** — a full-screen drawing surface (pen, marker, pencil) working
  with pointer, pen and touch. Strokes are recorded as vectors with pressure and
  timing, capped at 300 strokes / 30,000 points per drawing.
- **Home feed** — a finite feed (max 50 items) with author, a full-width gesture
  preview and hand-drawn reactions. There is an explicit "you're all caught up"
  marker and no infinite scroll.
- **Il mio taccuino (My notebook)** — the chronological list of gestures you
  published, each one playable via replay, with badges for reflections and rooms.
- **Riflessioni (Reflections)** — a collective notebook: one open weekly question,
  answered with a drawing instead of a comment.
- **Stanze (Rooms)** — shared rooms, each with a hand-drawn icon and its own feed.
  Rooms are joinable by link and cleaned up automatically when empty.
- **Informational views** — Manifesto, Come funziona and Privacy live inside the same
  shell, not as separate pages.
- **Verifiable sessions** — each session carries a SHA-256 digest and a demo
  signature, plus gesture stats (duration, average pressure, speed).
- **Conscious-use choices** — no vanity metrics, no engagement algorithms, no
  infinite scroll.

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| UI | Material UI 5 with a custom light "paper / ink" theme (Material Design 3 inspired) |
| State | Zustand |
| Drawing | Native Canvas 2D API + pointer events (no WebGL) |
| Backend | Node.js 20, Fastify 4, TypeScript, Zod |
| Persistence | Browser `localStorage` for strokes, profile and consent; the backend keeps rooms in memory |

## Repository structure

```
.
├── apps/
│   └── web/            # Next.js application (App Router, MUI)
├── backend/            # Fastify authenticity API
├── docs/               # API, design, social and privacy documentation
├── render.yaml         # Render blueprint for the backend service
└── .github/            # Issue and pull request templates
```

## Getting started

Requirements: Node.js 20+ and npm.

### Web app

```bash
cd apps/web
npm install
npm run dev
# http://localhost:3000
```

### Backend

```bash
cd backend
npm install
npm run dev
# http://localhost:3333
```

Run both at once to exercise the full flow. The web app talks to the backend at
`NEXT_PUBLIC_API_URL` (default `http://localhost:3333`).

## Environment variables

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `apps/web` | `http://localhost:3333` | Base URL of the backend API |
| `PORT` | `backend` | `3333` | Port the Fastify server listens on |
| `NODE_ENV` | `backend` | `development` | Runtime environment (`development`, `production`, `test`) |

## Deployment

- **Web** — deploy `apps/web` to Vercel. The project ships a `vercel.json` with the
  `nextjs` framework preset.
- **Backend** — deploy `backend` to Render using the included `render.yaml`
  blueprint (Docker runtime, free plan, health check on `/api/health`).

## Documentation

| Document | Contents |
| --- | --- |
| [apps/web/README.md](apps/web/README.md) | Web app structure, scripts and conventions |
| [apps/web/workflow.md](apps/web/workflow.md) | Drawing and publishing lifecycle |
| [backend/README.md](backend/README.md) | Backend structure, scripts and runtime notes |
| [docs/backend/api.md](docs/backend/api.md) | Full HTTP API reference |
| [docs/social/feature-scope.md](docs/social/feature-scope.md) | Social feature scope |
| [docs/social/ux-blueprint.md](docs/social/ux-blueprint.md) | UX blueprint of the shell and views |
| [docs/ui/ux-plan.md](docs/ui/ux-plan.md) | Design system and visual language |
| [docs/ui/layout.md](docs/ui/layout.md) | Application shell layout |
| [docs/manifesto.md](docs/manifesto.md) | The manifesto in full |
| [docs/privacy/](docs/privacy) | DPIA, privacy center and vendor registry |

## Status

This is a prototype, not production software.

- Rooms are held in memory and are lost on backend restart.
- Strokes, profile and consent are stored client-side in `localStorage`.
- The signature is a demo mechanism (SHA-256 via the Web Crypto API), not a real
  WebAuthn attestation.
- There is no database and no authentication provider yet.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Released under the GNU Affero General Public License v3.0 (AGPL-3.0). See
[LICENSE](LICENSE).

The AGPL is a strong copyleft license: anyone who runs a modified version of
Lineografo as a network service must offer the corresponding source code to its users.
