# Application shell layout

The layout rendered by `apps/web/src/components/layout/AppShell.tsx`.

## Grid

The shell uses a CSS grid.

| Breakpoint | Columns |
| --- | --- |
| Small (`xs`) | `minmax(0, 1fr)` — single column |
| Medium and up (`md`) | `200px minmax(0, 756px) 300px` — sidebar, feed, right rail |

On desktop the columns are spread to the edges of the window
(`justifyContent: space-between`) so the shell uses the full width while the central
feed stays readable at up to 756px.

## Columns

### Side nav (200px)

Sticky on desktop (`top: 20`). Holds the clickable brand, the main navigation, the
"Nuovo disegno" button, the informational links and the profile entry.

### Main column (up to 756px)

Renders the active view. On Home:

- the compose card is sticky at the top (`top: 16`, `zIndex: 2`) so it stays reachable
  while scrolling the feed,
- below it, the feed.

### Right rail (300px)

Sticky on desktop (`top: 20`). Hidden below the `md` breakpoint. Holds the reflection
prompt, the weekly theme and the trust card.

## Spacing

- Outer padding: `px: { xs: 2, md: 3 }`, `py: 2`, `pb: 6`.
- Grid gap: `{ xs: 3, md: 3.5 }`.
- Vertical stack spacing inside views: `2.5`.

## Room header

When a room is active, `AppShell` receives a `header` node. It renders a sticky
colored bar (the room color) with the room icon or initial, the room name, the live
participant count, and "copy link" / "leave" actions.

## Mobile behavior

Below `md` the shell collapses to a single column: the side nav and right rail stack
above and below the feed, the rail is hidden, and the full-screen canvas takes over
the viewport while drawing.
