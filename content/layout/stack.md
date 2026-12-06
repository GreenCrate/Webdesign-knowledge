---
title: Stack and cluster
type: component
status: stable
summary: Two spacing primitives, a vertical stack and a wrapping horizontal cluster, that set consistent gaps between any children.
tags: [layout, spacing, flex, gap]
related: [card]
specs:
  Element: Any (usually <div>)
  Classes: ui-stack, ui-cluster
  Gap: --ui-gap (defaults to --ui-space-4)
  Modifiers: --tight, --loose, ui-cluster--between
  JavaScript: None
layout: padded
previewHeight: 300
updated: 2026-12-06
---
## Usage {#usage}

`ui-stack` puts its children in a column with an even gap. `ui-cluster` puts them in a row that wraps, which is right for groups of buttons, tags or toolbar items. Neither adds margins to the children, so they work around any component, such as a list of [[card]]s.

Change the gap with the modifiers or set `--ui-gap` inline: `style="--ui-gap: var(--ui-space-6)"`. Nesting stacks is the normal way to build a page's vertical rhythm.

## Variants {#variants}

```html preview "Cluster with space between"
<div class="ui-cluster ui-cluster--between" style="padding:12px;border:1px dashed var(--ui-color-border-strong);border-radius:10px">
  <strong>Components</strong>
  <div class="ui-cluster ui-cluster--tight">
    <span style="padding:4px 10px;border-radius:999px;background:var(--ui-color-accent-soft)">stable</span>
    <span style="padding:4px 10px;border-radius:999px;background:var(--ui-color-info-soft)">beta</span>
  </div>
</div>
```

## Accessibility {#accessibility}

- Layout classes change only the visual arrangement, never the reading order. Keep the source order the order people should read in.
- Do not use these to fake structure: a list of items is still a `<ul>`; put `ui-stack` on the `<ul>` itself.
