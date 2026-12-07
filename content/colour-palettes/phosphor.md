---
title: Phosphor
type: palette
status: beta
summary: Phosphor green and amber on a near-black screen: the colours of an old CRT terminal.
tags: [green, amber, terminal, dark, retro]
related: [crt-terminal]
colors:
  Phosphor: "#33ff66"
  Amber: "#ffb000"
  Moss: "#1f7a3a"
  Screen: "#050a06"
roles:
  accent: Phosphor
  electric: Amber
  orchid: Moss
  glow: Phosphor
  text: Screen
specs:
  Mood: Retro, technical, night
  Use for: Text and lines Phosphor, warnings Amber, background Screen (use dark mode)
credit: Idea from a "12 UI styles" reel; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Made for dark mode (`data-mode="dark"`), where it is green on black. In light mode it turns into dark green ink on a pale green screen. The CRT terminal theme makes the lines and text glow.

## Accessibility {#accessibility}

Phosphor and Amber are well above 7:1 on Screen. Glow is decoration: the text is readable without it.
