---
title: Claymorphism
type: theme
status: beta
summary: Puffy, rounded shapes in soft palette tints, with an outer drop shadow and inner light and shade like modelling clay.
tags: [claymorphism, 3d, soft, rounded, playful]
related: [neumorphism]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: surfaces, borders, radius, shadows, focus ring
  Adds: Inner highlight and shade on every surface
  Pairs with: pastel palettes such as Mint or Glass sky
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `claymorphism.css` after `tokens.css` and set `data-theme="claymorphism"` on `<html>`. Surfaces are light tints of the palette electric and orchid colours. Each one has three shadows: a soft coloured drop, a white inner highlight at the top left and a darker inner shade at the bottom right. Buttons are pills. In dark mode the highlight drops to a few percent.

## Accessibility {#accessibility}

- Text uses the palette text colours on light tints, so contrast stays high.
- The large radius and soft edges make it friendly; keep it for consumer apps rather than dense tools.
