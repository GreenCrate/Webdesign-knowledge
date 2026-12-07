---
title: Risograph
type: theme
status: beta
summary: Flat spot-colour ink with paper grain and slightly offset second-colour shadows, as if printed in two passes.
tags: [risograph, print, grain, analogue, playful]
related: [riso, hand-drawn-sketch]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: borders, radius, shadows, background, focus ring
  Adds: Grain texture and misregistered shadows
  Pairs with: the Riso palette
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `risograph.css` after `tokens.css` and set `data-theme="risograph"` on `<html>`. A tiny SVG noise texture gives every surface paper grain, shadows are offset copies in the palette orchid colour (the "second ink"), and headings get a misregistered shadow. Surfaces multiply over the page like ink. Pair it with [[riso]].

## Accessibility {#accessibility}

- The grain is very light and the offset shadows sit behind, never on, the text.
- In dark mode the ink blending turns off so text stays crisp.
