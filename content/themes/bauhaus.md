---
title: Bauhaus
type: theme
status: beta
summary: Flat geometry: square panels, round buttons, thick ink rules, no shadows, bold uppercase labels and a circle on every card.
tags: [bauhaus, geometric, flat, modernist, bold]
related: [bauhaus-primaries, neo-brutalism, swiss-editorial]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: borders, radius, shadows, weight, focus ring
  Adds: A decorative circle on cards
  Pairs with: the Bauhaus primaries palette
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `bauhaus.css` after `tokens.css` and set `data-theme="bauhaus"` on `<html>`. Panels are squares with 3px ink borders, buttons are circles and pills with uppercase labels, and each card carries a circle in the palette orchid colour. Primary buttons fill with the palette electric colour. Pair it with [[bauhaus-primaries]] for red, yellow and blue.

## Accessibility {#accessibility}

- Thick borders and ink text keep strong contrast.
- The circle is decoration and sits behind no text.
