# Social feature scope

What the social layer of Lineografo does today, and what is still missing.

## Identity

There is no authentication yet. Identity is a combination of two client-side values:

- a profile (name and avatar) stored in `localStorage` under `hand_user_profile`,
- an anonymous client id generated once and stored under `hand_client_id`.

The client id is what links a published gesture to its author in the personal
notebook. There are no accounts, sessions or password recovery.

## Home feed

- Chronological, newest first.
- Each card shows the author, a full-width gesture preview and the reactions.
- Hand-drawn reactions are stored locally and attached to a post.
- The feed is finite: it keeps at most `FEED_MAX_ITEMS` (50) entries and shows an
  explicit "you're all caught up" marker. There is no infinite scroll.
- There are no vanity metrics (no likes count, no views, no trending).

## Personal notebook — "Il mio taccuino"

- Lists the gestures published by the current client, newest first.
- Each entry can be tapped to replay the drawing.
- Entries carry a badge when they were born in a room ("Stanza") or answer a
  collective question ("Risposta", with the question text resolved by
  `reflectionId`).

## Reflections — "Riflessioni"

- A collective notebook built around one open weekly question.
- Answers are drawings, not comments.
- Answers are shown together, side by side, each one replayable.
- An archive of past questions is available.

## Rooms — "Stanze"

- A room has a name, a color and a hand-drawn icon.
- A room has its own feed and its own reaction list, held by the backend.
- Rooms are shared by link (`/room/[roomId]`) and show the live participant count.
- Rooms are ephemeral: they live in backend memory and are removed once empty.

## Not built yet

These are described in earlier planning documents but are not part of the current
product:

- typed comments and direct messages,
- a challenge/jam engine with rewards and boards,
- notifications and digests,
- moderation roles ("Custodi") and reporting,
- reputation badges and handshake validations,
- real authentication and an ML authenticity service.
