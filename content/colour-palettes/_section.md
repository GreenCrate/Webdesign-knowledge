---
title: Colour palettes
description: Named sets of colours with hex values, contrast checks and ready-to-use CSS custom properties.
icon: palette
order: 11
countLabel: [palette, palettes]
---
A palette is one Markdown file with its colours in the `colors` frontmatter. The build draws the swatches, checks each colour's contrast against white and black text, and writes the CSS variables (`--color-<name>`) for the CSS tab. To use a palette across the components, map its colours onto the tokens in a [[themes|theme]].
