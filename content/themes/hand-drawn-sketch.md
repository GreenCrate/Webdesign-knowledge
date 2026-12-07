---
title: Hand-drawn sketch
type: theme
status: beta
summary: Wobbly ink outlines, a handwriting font stack, lined paper and highlighter fills, as if drawn in a notebook.
tags: [sketch, hand-drawn, playful, paper, doodle]
related: [risograph, neo-brutalism]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: font, borders, radius, shadows, background, focus ring
  Adds: Irregular radii and a ruled-paper background
  Pairs with: light palettes with a bright electric colour
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `hand-drawn-sketch.css` after `tokens.css` and set `data-theme="hand-drawn-sketch"` on `<html>`. The radius tokens become uneven ellipses, so every box looks drawn by hand, and cards and alerts tilt by half a degree. Primary buttons are filled with a highlighter tint of the palette electric colour, titles get a wavy underline, and the page is ruled paper.

## Accessibility {#accessibility}

- Handwriting fonts are harder to read; use the theme for playful products, short text and prototypes.
- The tilt is tiny and static, so it does not affect motion settings.
