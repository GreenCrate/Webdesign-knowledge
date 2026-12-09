---
title: Liquid glass
type: theme
status: beta
summary: Frosted, translucent surfaces over a soft colour field from the active palette, with a bright specular top edge, a light inner rim and glossy buttons.
tags: [glass, frosted, translucent, blur]
related: [glass-sky, side-navigation, dark, glass-shader]
requires: [button, text-field, alert, cards, glass-shader]
specs:
  Layer: Theme (style only; colours come from the palette)
  Tokens changed: surfaces, borders, radius, shadows, focus ring
  Adds: --ui-glass-tint, -blur, -border, -border-width, -edge, -drop, -sheen, -panel, -scene
  Recipe: 35% tint, blur(24px) saturate(180%), 2px border at 70%, inset 0 2px highlight, 0 20px 40px shadow, top sheen
  Fallback: Solid surfaces without backdrop-filter
previewHeight: 460
updated: 2026-12-06
---
## Usage {#usage}

Load `liquid-glass.css` after `tokens.css` and set `data-theme="liquid-glass"` on `<html>`. It is style only: every colour comes from the palette tokens, so it combines with any palette and with dark mode. It was designed with the [[glass-sky]] palette (`data-palette="glass-sky"`); with the default tokens it turns ultraviolet.

The theme paints a soft colour field (`--ui-glass-scene`) behind the page from the palette's electric, orchid and glow colours, so there is something for the glass to blur. Swap that token for a photo or your own gradient.

Each glass surface follows one recipe, and every part is a token. The tint is the palette's surface colour at 35% (`--ui-glass-tint`). It is frosted with `blur(24px) saturate(180%)` (`--ui-glass-blur`) and has a 2px border at 70% (`--ui-glass-border`). An inner 2px highlight runs along the top edge (`--ui-glass-edge`), with a soft `0 20px 40px` drop shadow (`--ui-glass-drop`) and a top-down sheen (`--ui-glass-sheen`). In dark mode the tint follows the dark surface, and the white border, highlight and sheen drop to a few percent so they stay subtle. Buttons and pills are fully rounded, and solid buttons get the same sheen over the accent.

To frost a custom element:

```css
.my-panel {
  background: var(--ui-glass-tint) var(--ui-glass-sheen);
  backdrop-filter: var(--ui-glass-blur);
  border: var(--ui-glass-border-width) solid var(--ui-glass-border);
  box-shadow: var(--ui-glass-edge), var(--ui-glass-drop);
  border-radius: 999px;
}
```

## Accessibility {#accessibility}

- Text uses the palette's text colours. With Glass sky, text is `#0f1320` and muted text `#3a4258`, both above 7:1 on the frosted surface. Keep busy photos soft behind glass.
- Where `backdrop-filter` is not supported, surfaces turn almost solid, so the text never sits on bare colour.
- The focus ring is a surface-coloured gap plus an accent ring, so it shows on glass and on colour alike.
