---
title: Themes
description: Token overrides that restyle every component at once, such as dark mode, high contrast or a brand look.
icon: theme
order: 13
countLabel: [theme, themes]
---
A theme sets the **style**: surfaces, borders, radius, shadows and effects. It changes the `--ui-color-*` tokens inside `[data-theme="<id>"]`, and takes every colour from the palette tokens (`--ui-palette-*`), so any theme works with any [[colour-palettes|colour palette]]. Dark is a **mode** (`data-mode="dark"`) that works with both. Put the attributes on `<html>`, for example `<html data-theme="liquid-glass" data-palette="glass-sky" data-mode="dark">`. The preview shows the theme on a set of real components.

To try a theme on this whole site, open it and press **Apply to site**, or pick it from the look menu in the top bar. It keeps the palette you chose, and the light/dark switch still works. Your choice is saved in this browser.
