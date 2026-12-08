# Lineografo — Web app

The Next.js application. It renders the whole product as a single client-side shell:
drawing, feed, notebook, reflections, rooms and informational views all live in the
same page and are switched without navigating.

## Stack

- Next.js 14 (App Router) and React 18, TypeScript.
- Material UI 5 with a custom light theme (see `src/theme/theme.ts`).
- Zustand for client state.
- Native Canvas 2D API and pointer events for drawing.

## Structure

```
src/
  app/
    layout.tsx            # Root layout: MUI cache, theme and onboarding providers
    page.tsx              # Renders <AppShell />
    globals.css
    room/[roomId]/page.tsx  # Shared room route
  components/
    layout/               # AppShell, SideNav, Logo, RitualTimeline
    social/               # Feed, compose box, previews, viewers and views
      views/              # Home feed, Stanze, Taccuino, Riflessioni, Manifesto, ...
    canvas/               # CanvasStage, StudioBox, tools and HUD
    rooms/                # Room sidebar, create room and icon drawer
    share/                # SharePanel (publish a drawing)
    onboarding/           # First-run modal and consent
    privacy/              # Privacy center dashboard
    user/                 # Profile editor
    providers/            # Theme provider
  lib/
    stroke/               # Stroke types, store, export, signature, limits, persistence
    feed/store.ts         # Feed, reactions and conversations store
    rooms/                # Rooms store and room session helpers
    user/                 # Profile and client id
    privacy/              # Consent preferences and data export
    api/                  # Backend base URL and client
    content.ts            # Static seed content (feed, reflections, rooms, profile)
    workflow.ts           # Legacy module/milestone metadata
  theme/theme.ts          # MUI theme
```

## How it works

- `AppShell` owns the current view (`home`, `stanze`, `taccuino`, `riflessioni`,
  `manifesto`, `come-funziona`, `privacy`) and the drawing overlay. Views are not
  routes.
- `CanvasOverlay` is a full-screen dialog that hosts `CanvasStage` and `SharePanel`.
  It can be opened from any view; `origin` records whether the drawing is a normal
  post or an answer to a reflection.
- The `stroke` store records each gesture as a `StrokePath` (points with pressure and
  time). `exporter.ts` turns the session into a `SessionPayload`; `signature.ts`
  computes a SHA-256 digest and a demo signature with the Web Crypto API.
- `SharePanel` posts the payload to the backend, then adds the item to the local
  feed store (and to the active room, when in one).
- `StrokePreview` renders a static preview and `StrokeViewerModal` replays the strokes
  in time order, using each stroke's `durationMs`.
- Persistence is client-side. Keys used in `localStorage`:

  | Key | Contents |
  | --- | --- |
  | `hand-strokes-local` | Current drawing draft |
  | `hand_user_profile` | Name and avatar |
  | `hand_client_id` | Anonymous client id |
  | `hand_privacy_preferences` | Consent toggles |
  | `hand_room_session_<roomId>` | Room session id |

## Scripts

```bash
npm run dev     # next dev, http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
npm run lint    # next lint
```

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3333` | Base URL of the backend API |

## Conventions

- Use the MUI `sx` prop for styling so types stay aligned.
- The theme radius base is 4, so `borderRadius: 3` in `sx` renders 12px.
- The desktop shell uses a three-column grid (sidebar, feed, right rail). The feed
  column is capped for readability and the side columns are sticky on desktop.

## Notes

`paper` and `@tanstack/react-query` are declared in `package.json` but are not used
by the current source. Drawing is done with the native Canvas 2D API.
