---
title: High contrast
type: theme
status: draft
summary: Maximum contrast with black text, white surfaces, solid borders and a thick focus outline, for accessibility-first products.
tags: [accessibility, contrast, a11y]
related: [dark]
specs:
  Layer: Theme (style only; works with any palette and with dark mode)
  Tokens changed: colours, borders, radius, focus ring
  Text contrast: 21:1 on surfaces
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Load `high-contrast.css` after `tokens.css` and set `data-theme="high-contrast"` on `<html>`. Neutrals become pure black and white, and the active palette's accent is darkened (lightened in dark mode) so it keeps strong contrast. It works with any palette and with `data-mode="dark"`. It is a good opt-in setting for people with low vision, and a useful test: if a component is hard to use in this theme, it relies too much on subtle colour.

## Accessibility {#accessibility}

- All text is pure black on white or white on black (21:1).
- Borders are darker and focus rings are thick, so state never depends on colour alone.
- Radii are smaller to make edges easier to see. This theme does not replace the operating system's forced-colours mode; components still work there because they use real borders.
