# Design system

The visual language of Lineografo. It replaces the earlier dark, "studio vibe"
direction: the interface is now light and paper-like, so that the ink of the gesture
is what stands out.

## Principles

1. **Process over output** — duration, rhythm and stroke counts are always visible
   next to the content.
2. **The paper is the stage** — a light, warm background keeps the drawn line as the
   focal point.
3. **Calm over urgency** — no badges to chase, no counters to grow, no auto-play.
4. **Functional, not nostalgic** — Material Design 3 structure, not a skeuomorphic
   notebook.

## Palette

Defined in `apps/web/src/theme/theme.ts`.

| Role | Value | Use |
| --- | --- | --- |
| Ink | `#1c1917` | Primary text, default brush color |
| Terracotta | `#b85c38` | Primary actions |
| Teal | `#2f6f7c` | Secondary accents |
| Amber | `#c98a2b` | Warnings and tertiary accents |
| Cream | `#f2ede3` | App background |
| Paper | `#fbf8f3` | Cards and surfaces |

The theme is light (`mode: "light"`). Text is ink with a muted secondary variant at
62% opacity. Dividers sit at 10% ink.

## Typography

- Family: `"Space Grotesk", "Inter", -apple-system, ...`.
- Headings are semibold with negative letter spacing.
- Buttons are not uppercased.
- Overlines use wide letter spacing for section labels.

## Shape and elevation

- Base radius is 4, so `borderRadius: 3` in `sx` renders 12px, the standard for cards
  and panels.
- Cards use a 16px radius, a 1px ink border at 8% and a very soft shadow; elevation is
  disabled in favor of borders.
- Buttons are pill-shaped (`999px`).
- Inputs use a 10px radius.

## Components

- **Cards** (`MuiCard`) — paper background, 1px border, soft shadow. The standard
  container for feed posts, notebook entries and answers.
- **Dialogs** (`MuiDialog`) — paper background, 16px radius, deep soft shadow. Used
  for the full-screen canvas and the stroke viewer.
- **Chips** (`MuiChip`) — outlined with an ink border at 10%. Used for badges like
  "Stanza" and "Risposta".
- **Buttons** (`MuiButton`) — pill-shaped, no elevation.
- **Paper** (`MuiPaper`) — no background image, 14px radius.

## Backgrounds and effects

- `MuiCssBaseline` sets the cream background and ink text.
- Selection is tinted terracotta at 22%.
- The app bar uses a translucent cream with a 14px blur and a bottom hairline; it is
  used for the room header.
