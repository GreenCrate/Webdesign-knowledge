---
title: Dark
type: theme
status: beta
summary: Dark mode for every component, palette and theme. Each palette brings its own dark values; this file holds Ultraviolet's midnight-violet ones.
tags: [dark, mode, night]
related: [ultraviolet, high-contrast]
specs:
  Layer: Mode (combines with any theme and palette)
  Tokens changed: palette colours, status colours, shadows
  Auto: Optional prefers-color-scheme snippet
mode: dark
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Dark is a mode, not a style, so it combines with any theme and palette. Load `dark.css` after `tokens.css` and set the attribute on the page:

```html
<html data-mode="dark" data-theme="liquid-glass" data-palette="glass-sky">
```

`dark.css` switches the palette tokens (`--ui-palette-*`) to Ultraviolet's dark values and darkens the status colours and shadows. Every other palette's CSS has its own `[data-palette="<id>"][data-mode="dark"]` block, and themes such as [[liquid-glass]] and [[high-contrast]] add their own dark adjustments.

To follow the visitor's system setting, add the attribute with a little script, or copy the variables into a `@media (prefers-color-scheme: dark) { :root { … } }` block. On this site, the light/dark switch in the top bar sets the mode.

## Accessibility {#accessibility}

- Body text on the surface colour is above 12:1; muted text stays above 4.5:1.
- Shadows are deeper because light shadows disappear on dark backgrounds; borders carry more of the separation.
- Check images and illustrations: anything with a white background will glare in dark mode.
