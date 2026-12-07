---
title: Colour palettes
description: Named sets of colours with hex values, contrast checks and ready-to-use CSS custom properties.
icon: palette
order: 12
countLabel: [palette, palettes]
---
A palette is one Markdown file with its colours in the `colors` frontmatter. The build draws the swatches, checks each colour's contrast against white and black text, and writes the CSS for the CSS tab: plain variables (`--color-<name>`) and the palette layer for the components (`--ui-palette-*` inside `[data-palette="<id>"]`), with light and dark values. Name colours for jobs with `roles` (accent, electric, orchid, glow, bg, text, muted); otherwise the build takes the most colourful one as the accent, darkened or lightened until it passes contrast. A palette sets only colours, so it combines with any [[themes|theme]].

To try a palette on this whole site, open it and press **Apply to site**, or pick it from the look menu in the top bar. It keeps the theme you chose and follows the light/dark switch. Your choice is saved in this browser.
