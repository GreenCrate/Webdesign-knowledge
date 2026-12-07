---
title: CRT terminal
type: theme
status: beta
summary: A monospace console: square boxes, 1px phosphor lines, glowing text and faint scanlines.
tags: [terminal, crt, monospace, retro, hacker]
related: [phosphor, retro-os]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: font, surfaces, borders, radius, shadows, background, focus ring
  Adds: Scanlines and a text glow
  Pairs with: the Phosphor palette in dark mode
previewHeight: 460
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `crt-terminal.css` after `tokens.css` and set `data-theme="crt-terminal"` on `<html>`. Everything uses the mono font, lines and glow take the palette accent, and the page gets faint scanlines. Card titles start with a prompt (">"). Use it with [[phosphor]] and `data-mode="dark"` for green on black.

## Accessibility {#accessibility}

- The glow is a soft text-shadow; text is readable without it.
- Scanlines are faint and static.
