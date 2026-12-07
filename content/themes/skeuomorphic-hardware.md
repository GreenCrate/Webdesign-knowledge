---
title: Skeuomorphic hardware
type: theme
status: beta
summary: Panels like studio gear: brushed surfaces, bevelled edges, recessed fields with a lit lip and keys that sink when pressed.
tags: [skeuomorphism, hardware, bevel, retro, tactile]
related: [neumorphism, retro-os]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: surfaces, borders, radius, shadows, focus ring
  Adds: Bevel highlights and key travel
  Pairs with: warm, light palettes; dark mode makes it gunmetal
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `skeuomorphic-hardware.css` after `tokens.css` and set `data-theme="skeuomorphic-hardware"` on `<html>`. Surfaces get a faint brushed texture and a top highlight, fields are recessed with an inner shadow and a lit bottom lip, and buttons sit on a 3px "travel" shadow that they press down into. Card labels use the mono font, like printed panel text.

## Accessibility {#accessibility}

- Bevels are extra; borders stay, so edges do not depend on shading.
- With reduced motion, buttons do not move when pressed.
