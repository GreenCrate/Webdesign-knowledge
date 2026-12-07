---
title: Retro OS
type: theme
status: beta
summary: A 1-bit desktop: square corners, 1px ink lines, hard drop shadows, striped title bars and a pixel-era system font stack.
tags: [retro, pixel, desktop, monochrome, nostalgia]
related: [neo-brutalism, crt-terminal]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: font, colours, borders, radius, shadows, background, focus ring
  Adds: Striped title bars on cards; dithered desktop pattern
  Pairs with: any palette (it uses only text and surface)
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `retro-os.css` after `tokens.css` and set `data-theme="retro-os"` on `<html>`. The accent becomes the palette text colour, so everything is ink on paper, like an early desktop. Cards get a striped title bar, buttons a double outline, and the page a fine dither pattern. The font stack prefers classic system fonts and falls back to monospace.

## Accessibility {#accessibility}

- Ink on surface is the palette text contrast (usually above 12:1).
- Pressed buttons invert, so the state does not rely on colour.
