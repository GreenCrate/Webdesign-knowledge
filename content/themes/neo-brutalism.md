---
title: Neo-brutalism
type: theme
status: beta
summary: Thick ink outlines, hard offset shadows, bold type and loud flat fills; buttons jump and press with the shadow.
tags: [brutalism, bold, outline, flat, playful]
related: [brutal, retro-os, bauhaus]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: borders, radius, shadows, weight, focus ring
  Adds: Hard shadows without blur
  Pairs with: the Brutal palette
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `neo-brutalism.css` after `tokens.css` and set `data-theme="neo-brutalism"` on `<html>`. Outlines and shadows use the palette text colour, so the look stays ink on colour in any palette. Primary buttons fill with the palette electric colour, cards with a tint of orchid. Buttons lift on hover and press flat on click. Pair it with [[brutal]] for the classic lemon, pink and aqua.

## Accessibility {#accessibility}

- Thick outlines and solid ink text keep strong contrast on every fill.
- With reduced motion, buttons do not move on hover.
