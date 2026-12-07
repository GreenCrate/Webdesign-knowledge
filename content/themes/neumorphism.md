---
title: Neumorphism
type: theme
status: beta
summary: Soft, extruded surfaces in the background colour, shaped by a light and a dark shadow; inputs and pressed buttons sink in.
tags: [neumorphism, soft-ui, shadow, minimal]
related: [claymorphism, skeuomorphic-hardware]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: surfaces, borders, radius, shadows, focus ring
  Adds: --ui-shadow-in (inset)
  Pairs with: any light palette; with dark mode the shadows deepen
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `neumorphism.css` after `tokens.css` and set `data-theme="neumorphism"` on `<html>`. Every surface takes the palette background, and depth comes from two shadows: a light one up and to the left and a dark one down and to the right (`--ui-shadow*`). Fields and pressed buttons use the inset `--ui-shadow-in`. It works best with quiet, light palettes.

## Accessibility {#accessibility}

- Soft UI has weak edges. Text keeps the palette contrast, but borders are gone, so the theme keeps a clear accent focus ring and solid primary buttons.
- Use it for small, calm surfaces such as settings and controls, not for dense content.
