---
title: Dark
type: theme
status: beta
summary: A dark mode for every component, with deep midnight-violet surfaces, a lighter violet accent and orchid focus rings.
tags: [dark, mode, night]
related: [ultraviolet, high-contrast]
specs:
  Applies with: data-theme="dark"
  Based on: Ultraviolet
  Tokens changed: colours, shadows, focus ring
  Auto: Optional prefers-color-scheme snippet
previewHeight: 420
updated: 2026-12-06
---
## Usage {#usage}

Load `dark.css` after `tokens.css` and set the attribute on the page:

```html
<html data-theme="dark">
```

To follow the visitor's system setting, add the attribute with a little script, or copy the variables into a `@media (prefers-color-scheme: dark) { :root { … } }` block.

The accent is lighter than in the light theme (`--ui-color-accent`) so it keeps its contrast on dark surfaces, and `--ui-color-accent-contrast` flips to dark text on it.

## Accessibility {#accessibility}

- Body text on the surface colour is above 12:1; muted text stays above 4.5:1.
- Shadows are deeper because light shadows disappear on dark backgrounds; borders carry more of the separation.
- Check images and illustrations: anything with a white background will glare in dark mode.
