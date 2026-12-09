---
title: Glass shader
type: utility
status: beta
summary: One WebGL canvas behind the page draws the glass themes' background and glass surfaces in one pass, in place of CSS backdrop-filter and SVG filters.
tags: [glass, webgl, shader, performance, refraction, backdrop-filter]
related: [liquid-glass, real-glass, prism-glass]
specs:
  Element: <canvas data-ui-glass-gl-canvas>, added to <body> by the script
  JavaScript: glass-shader.js (WebGL 1, no dependencies)
  Hook: data-theme or data-ui-site-theme set to liquid-glass, real-glass or prism-glass; data-ui-glass-gl on <html> while it draws
  Fallback: Without WebGL, or with reduced transparency, the CSS glass stays
  Reduced motion: Prism glass's light stops moving
---
## Usage {#usage}

Load `glass-shader.js` at the end of `<body>` on a page using [[liquid-glass]], [[real-glass]] or [[prism-glass]]. It starts when `<html>` carries one of those themes and follows theme, palette and mode changes.

CSS glass redraws every `backdrop-filter` surface whenever anything behind it moves, and Real and Prism glass add SVG displacement filters with three or seven passes per surface. The shader draws the background and all the glass in one full-screen pass, so the cost no longer grows with the number of surfaces. It reads the scene and filter values from the theme's CSS, and takes over every element the theme gives a `backdrop-filter`: tint, border and text stay in the page.

The canvas only knows the theme's background, so surfaces that page content passes under keep their CSS blur: `.topbar`, `.sidebar`, `.ui-modal__panel` and anything with `data-ui-glass-keep`.

## Accessibility {#accessibility}

- The canvas is `aria-hidden`, takes no pointer events and sits behind all content.
- With `prefers-reduced-transparency` it does not run; with `prefers-reduced-motion` Prism glass's light holds still.
