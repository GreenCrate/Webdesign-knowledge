---
title: Plasma glow
type: theme
status: beta
summary: Deep surfaces with neon edges: borders, shadows and buttons glow in the palette accent and electric colours.
tags: [glow, neon, dark, gradient, futuristic]
related: [neon-nighttime, liquid-glass]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: borders, radius, shadows, background, focus ring
  Adds: Glow shadows and a gradient background
  Pairs with: dark mode and vivid palettes such as Neon nighttime
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `plasma-glow.css` after `tokens.css` and set `data-theme="plasma-glow"` on `<html>`. Made for dark mode. Borders and shadows are the palette electric colour at low strength, so surfaces seem lit from the edges, and primary buttons use an accent-to-electric gradient with a glow. A soft accent wash sits at the top of the page.

## Accessibility {#accessibility}

- Glow is decoration; text keeps the palette contrast. The focus ring adds a glow on top of a solid ring.
- In light mode the glow softens. Check that it still reads as an edge.
