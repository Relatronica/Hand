# Drawing and publishing workflow

This document describes the actual lifecycle of a drawing in the Lineografo web app,
from first run to published content and replay.

## 1. First run — onboarding and consent

On mount, `OnboardingProvider` checks whether a profile exists and whether biometric
consent was granted. If either is missing, it shows `OnboardingModal`, which collects:

- a display name and an avatar,
- explicit consent for biometric processing of stroke data.

Both are stored in `localStorage` (`hand_user_profile`, `hand_privacy_preferences`).
The app is usable only after this step, so that no content is created without consent.

## 2. Recording a gesture

A drawing starts from the canvas overlay (`CanvasOverlay`), opened from any view:

- the sidebar "Nuovo disegno" button,
- the compose card on the home feed,
- the reflection view,
- the notebook and the "Come funziona" view.

Inside `CanvasStage`:

1. `pointerdown` starts a new `StrokePath` and captures the pointer.
2. `pointermove` appends points as `{ x, y, pressure, t }` in CSS pixels relative to
   the canvas bounding box.
3. `pointerup` closes the stroke and stores its `durationMs`.

Strokes are held in the Zustand `stroke` store. The canvas uses `touchAction: none`
and `setPointerCapture` so the page does not scroll while drawing on touch devices.
Complexity is capped by `STROKE_LIMITS` (300 strokes, 30,000 points); a HUD warns as
the limit approaches. The current draft is mirrored to `localStorage`
(`hand-strokes-local`).

## 3. Building and signing the payload

`SharePanel` turns the session into a `SessionPayload` via `buildSessionPayload`:

- `sessionId`, `userId`, `deviceId`, `startedAt`, `endedAt`,
- `stats` (total duration, stroke count, average pressure, average speed),
- `strokes`, each serialized as `[x, y, pressure, t]` with rounded values and at
  least two points.

`mockSignPayload` then computes a SHA-256 digest of the JSON payload with the Web
Crypto API and derives a demo signature from it. This is a placeholder for a real
WebAuthn attestation.

## 4. Publishing

`SharePanel` posts `{ payload, digest, signature }` to `POST /api/strokes/commit`.
On success it:

- adds a feed item to the local `feed` store, carrying author, owner id, creation
  time, and optional `reflectionId` / `roomId` / `roomName`,
- if the user is inside a room, also posts the item to
  `POST /api/rooms/:roomId/feed`,
- resets the drawing session and shows a short "Inviato!" confirmation before the
  overlay closes and the new item appears in the feed.

If the request fails, the error is shown and the drawing is kept.

## 5. Viewing and replay

Published gestures appear in the feed, in the personal notebook (`TaccuinoView`, only
items owned by the current client id) and, when they answer a reflection, in the
reflection view. Each preview is clickable and opens `StrokeViewerModal`, which
replays the strokes in order using each stroke's `durationMs` — so the replay timing
follows the real gesture rather than the point count.

## 6. Rooms

A room is created from the "Stanze" view with a name, a color and a hand-drawn icon
(`RoomIconDrawer`). Opening `/room/[roomId]`:

- checks that the room exists (polling every 3 seconds for the participant count),
- joins the room (`POST /api/rooms/:roomId/join`), reusing a stored session id when
  present,
- renders the shell with a room header and the room's feed,
- leaves the room when the component unmounts.

Rooms live in backend memory and are discarded when empty for long enough.
