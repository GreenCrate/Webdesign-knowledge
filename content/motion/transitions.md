---
title: Transitions
type: component
status: beta
summary: Eight ways to move between a list and a detail screen: slide, fade, zoom, shared element, modal sheet, flip, circle reveal and card stack.
useWhen: "Moving between a list and a detail screen, or any two app screens, so people see where they went."
avoidWhen: "Changes inside one screen (use a component's own motion) or full page loads on a multi-page site."
tags: [transition, animation, navigation, view-transitions, motion, screens]
related: [scroll-effects, mobile-navigation, cards]
specs:
  Element: <div class="ui-trans" data-ui-trans="<style>"> with two screens
  Base class: ui-trans
  Variants: slide, fade, zoom, shared, sheet, flip, circle, stack
  State: data-state="detail" on the frame
  Parts: __screen--explore, __screen--detail, __card, __media, __hero, __back
  JavaScript: transitions.js (state, tap point, shared-element FLIP)
  Hook: data-ui-trans
  Keyboard: Enter opens a card; the back button or Escape returns
  Reduced motion: Short crossfade for every style
layout: padded
previewHeight: 900
source: https://www.instagram.com/ale.uiux/
credit: Idea from the "Transition Styles, 8 ways to move between screens" post by ale.uiux; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Tap a card in any screen to open its detail screen, then press the back arrow in the top-left corner (or <kbd>Esc</kbd>) to return. Each list screen is titled with its transition. The same markup works for every style: set `data-ui-trans` on the frame and the script toggles `data-state="detail"`. The CSS moves the two screens, so each style is a few lines and easy to copy. Give the frame a size: the previews put it in a phone-shaped box.

Keep it quick. Movement between screens should be around 250 to 400 ms. Use the same style for the same kind of move across the app, so people learn what it means: slide for deeper, sheet for temporary, fade for sideways.

## Variants {#variants}

| Variant | Feels like | Use it for |
| --- | --- | --- |
| Slide | Going deeper, one level at a time | Hierarchical navigation, settings, drill-downs |
| Fade | A calm swap in place | Tabs or views at the same level, quick changes |
| Zoom | Diving into the thing you tapped | Opening an item from a grid or map |
| Shared element | The same object, now bigger | Card to detail, photo to viewer, product pages |
| Modal sheet | A temporary task on top | Forms, filters, sharing, anything you dismiss |
| Flip | The other side of the same item | Front and back of a card, settings for a widget |
| Circle reveal | A burst from the button | Starting something: compose, search, camera |
| Card stack | Screens piled like cards | Onboarding steps, stories, swipeable decks |

**Zoom and circle reveal** start from the tap point, which the script writes to `--x` and `--y` on the frame. **Shared element** uses a FLIP animation: the script measures the card image and the hero, then animates the hero from the card's position and size into place, and back again.

### With the View Transitions API {#view-transitions}

In a real app, the browser can do the shared element for you. Give the matching elements the same `view-transition-name` and change the page inside `document.startViewTransition()`. Supporting browsers capture both states and animate between them, and other browsers just switch screens.

```js
function openDetail(card) {
  card.querySelector('img').style.viewTransitionName = 'hero';
  if (!document.startViewTransition) return showDetail(card);
  document.startViewTransition(() => showDetail(card));
}
```

```css
.detail-hero { view-transition-name: hero; }
::view-transition-group(hero) { animation-duration: 350ms; animation-timing-function: cubic-bezier(.2, .8, .2, 1); }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*) { animation: none; } }
```

For multi-page sites, `@view-transition { navigation: auto; }` in both pages' CSS turns on the same effect for normal link clicks between pages on the same origin. The other styles here can also be written as `::view-transition-old(root)` and `::view-transition-new(root)` animations.

## Accessibility {#accessibility}

- With `prefers-reduced-motion`, every style becomes a short crossfade, and the shared element skips its FLIP animation. Zooms, flips and big slides can make some people feel sick, so never force them.
- The screen that is not shown is `inert` and `aria-hidden`, so keyboard and screen-reader users only reach the visible one.
- Opening a detail moves focus to its back button (an icon button labelled "Back"), and going back returns focus to the card you opened. <kbd>Esc</kbd> also goes back.
- Each card is a real `<button>` with a hidden name ("Open Lakeside cabin"), and each phone is a labelled group.
- An animation should never be the only sign that the screen changed. The new screen's heading and content say where you are.

## Sources {#sources}

- [MDN: View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
- [WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [Material Design: Transitions](https://m3.material.io/styles/motion/transitions/transition-patterns)
