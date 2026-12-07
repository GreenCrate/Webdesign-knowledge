---
title: Swiss editorial
type: theme
status: beta
summary: A typographic grid: hairline rules, no rounding or shadows, serif headlines over a grotesk and one strong accent.
tags: [swiss, editorial, typography, grid, minimal]
related: [swiss, bauhaus]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: font, borders, radius, shadows, focus ring
  Adds: --ui-font-display for headlines
  Pairs with: the Swiss palette
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `swiss-editorial.css` after `tokens.css` and set `data-theme="swiss-editorial"` on `<html>`. Cards lose their boxes and become blocks under a 2px rule, headlines switch to a serif (`--ui-font-display`), labels become small spaced capitals in the accent, and fields are a single underline. Pair it with [[swiss]] for ink, paper and signal red.

## Accessibility {#accessibility}

- Hierarchy comes from type and rules, not colour, so it survives greyscale.
- Underlined fields still have their labels and a visible focus ring.
