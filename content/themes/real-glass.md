---
title: Real glass
type: theme
status: beta
summary: Clear glass that refracts: an SVG displacement filter bends the background at the edges with a slight colour fringe, under a bright rim; frosted glass where refraction is not supported.
tags: [glass, refraction, svg-filter, translucent, lens]
related: [liquid-glass, glass-sky, reef-glass]
requires: [button, text-field, alert, cards, glass-shader]
specs:
  Layer: Theme (style only; colours come from the palette)
  Tokens changed: surfaces, borders, text, radius, shadows, focus ring, background
  Adds: --ui-glass-tint, -blur, -refract, -rim, -drop, -scene
  Refraction: SVG filter #ui-real-glass (feImage edge map, three feDisplacementMap passes, one per colour channel)
  Fallback: Frosted blur where SVG backdrop filters are not drawn; solid with reduced transparency
previewHeight: 460
credit: Idea from a "CSS blur vs real glass" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Load `real-glass.css` after `tokens.css`, set `data-theme="real-glass"` on `<html>`, and put the filter SVG from the HTML tab once in the page (anywhere in `<body>`). Unlike [[liquid-glass]], which frosts the background, real glass stays clear and **bends** it: the filter reads an edge map (red for sideways, green for up and down, grey for "no change" in the middle) and shifts the background by it, so lines curve near the edges like they do through a thick pane. Red, green and blue are shifted by slightly different amounts, which leaves the thin colour fringe you see on real glass. A bright top rim, a thin inner line and an inner shadow at the bottom give it thickness.

The theme paints soft pools of palette colour (`--ui-glass-scene`) so there is something to bend. Glass needs a busy background to look like glass: use a photo, a pattern or your own gradient.

**Support.** Refraction works where the browser draws SVG filters in `backdrop-filter` (Chromium-based browsers). The CSS checks for that and for the filter in the page. Safari and Firefox, and pages without the SVG, get frosted glass instead. When people turn on reduced transparency, surfaces turn solid.

## Accessibility {#accessibility}

- Text sits on a light tint with a darkened text colour, but clear glass over a busy background is the hardest case for contrast. Keep text short on glass, and check it over the real background you use.
- The edge distortion stays at the edges; the middle of each panel, where the text is, is not bent.
- `prefers-reduced-transparency` makes every surface solid. The focus ring is a white gap plus an accent ring, so it shows on any background.
- The effect has no motion, so it needs no reduced-motion rule.
