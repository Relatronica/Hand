# UX blueprint

How the Lineografo shell is organised and how a person moves through it.

## Shell

The whole product is one page. `AppShell` keeps the current view in state and swaps
the central column between views. There are no separate routes for the main views;
the only real route is a shared room at `/room/[roomId]`, which renders the same
shell with a room header.

The desktop layout is a three-column grid:

1. **Side nav** — brand (clickable back to home), the four main views (Home, Stanze,
   Il mio taccuino, Riflessioni), the "Nuovo disegno" action, the informational views
   (Manifesto, Come funziona, Privacy) and the profile entry.
2. **Main column** — the active view. On Home it holds the sticky compose card and the
   feed.
3. **Right rail** — the weekly reflection prompt, the weekly theme and the trust card.
   It is sticky on desktop and hidden on smaller screens.

See [docs/ui/layout.md](../ui/layout.md) for the exact measurements.

## Primary flow — draw and publish

1. Open the canvas from "Nuovo disegno", the compose card, or a reflection prompt.
2. Draw on the full-screen surface.
3. Send. A short confirmation appears, then the overlay closes and the gesture is in
   the feed.

When the overlay is opened from a reflection, the published item is tagged as an
answer; when it is opened inside a room, it is also posted to the room's feed.

## Views

- **Home** — compose card plus the finite feed.
- **Stanze** — room list and creation.
- **Il mio taccuino** — the author's own gestures, in time order.
- **Riflessioni** — the current question and the collection of drawn answers.
- **Manifesto**, **Come funziona**, **Privacy** — informational views inside the shell.

## Replay

Any gesture preview is clickable. `StrokeViewerModal` replays the strokes in the order
they were drawn, using each stroke's real duration, so the playback reproduces the
gesture rather than the finished image.

## Principles reflected in the UI

- The process is always visible: duration and stroke counts accompany the content.
- No engagement mechanics: the feed ends, metrics are absent, nothing auto-plays.
- The hand is central: the identity of who drew is always shown next to the gesture.
