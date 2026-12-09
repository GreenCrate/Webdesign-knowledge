---
title: Prism glass
type: theme
status: beta
summary: Thick optical glass over drifting caustic light and film grain: panels bend the backdrop and split it into a seven-band rainbow fringe, with curved bright rims, and every button and field is its own small lens.
tags: [glass, prism, refraction, dispersion, caustics, grain, lens, svg-filter]
related: [real-glass, liquid-glass, glass-sky]
requires: [button, text-field, alert, cards, glass-shader]
specs:
  Layer: Theme (style only; colours come from the palette, rim colours are a fixed spectrum)
  Tokens changed: surfaces, borders, text, radius, shadows, focus ring, background
  Adds: --ui-prism-tint, -blur, -refract, -lens, -rim, -drop, -grain, -caustics
  Refraction: SVG filters #ui-prism-glass (panels) and #ui-prism-lens (buttons and fields), seven displacement passes each
  Fallback: Frosted blur where SVG backdrop filters are not drawn; solid and still with reduced transparency
  Reduced motion: The caustic light stops moving
previewHeight: 460
source: https://www.instagram.com/metic.studio_official/
credit: Inspired by metic.studio, "Blur isn't glass" (liquid glass in 7 steps); original implementation
updated: 2026-12-07
---
## Usage {#usage}

Load `prism-glass.css` after `tokens.css`, set `data-theme="prism-glass"` on `<html>`, and put the filter SVG from the HTML tab once in the page (anywhere in `<body>`). It is style only, so it combines with any palette and with dark mode. Where [[liquid-glass]] frosts and [[real-glass]] bends, prism glass also **splits** the light. The look is built from six parts, and each one is a token:

| Part | What it does | Token |
|---|---|---|
| Caustic light | Four soft pools of palette colour drift slowly behind the page | `--ui-prism-caustics` |
| Film grain | Fine noise over the background only; the glass blurs it away, so panels stay clean | `--ui-prism-grain` |
| Refraction | The panel bends what is behind it near its edges | `--ui-prism-refract` |
| Dispersion | Seven colour bands, red to violet, are bent by different amounts, which leaves a rainbow fringe | filter `#ui-prism-glass` |
| Meniscus rim | A bright top edge, cool and warm spectral edges, an inner glow and a shaded lower lip | `--ui-prism-rim` |
| Lens controls | Buttons and fields are fully round and use a deeper edge map, so each one magnifies on its own | `--ui-prism-lens` |

To turn a custom element into prism glass:

```css
.my-panel {
  background: var(--ui-prism-tint);
  backdrop-filter: var(--ui-prism-refract);
  box-shadow: var(--ui-shadow);
  border-radius: var(--ui-radius-lg);
}
```

**Support.** Refraction and dispersion work where the browser draws SVG filters in `backdrop-filter` (Chromium-based browsers). The CSS checks for that and for the filters in the page. Safari and Firefox, and pages without the SVG, get frosted glass with the same rim, light and grain.

**Cost.** Each glass element runs seven displacement passes over its backdrop. That is fine for a card and a handful of controls; avoid it on long lists or large scrolling areas.

## Accessibility {#accessibility}

- Clear glass over moving light is a hard case for contrast. Text uses a darkened text colour on a tinted pane; keep text short on glass and check it over the background you use.
- The bending stays at the edges. The middle of each panel, where the text is, is not distorted.
- `prefers-reduced-motion` stops the caustic light. `prefers-reduced-transparency` makes every surface solid and removes the light and grain.
- The focus ring is a white gap plus an accent ring, so it shows on any background.
