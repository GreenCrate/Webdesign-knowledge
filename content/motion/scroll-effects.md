---
title: Scroll effects
type: component
status: beta
summary: Seventeen scroll animations, from reveals, stacking cards, counters and parallax to pinned sections that slide sideways, zoom through text, scrub a product, fill text, draw a route or fly through depth, plus a velocity marquee and a curtain footer.
useWhen: "Landing and story pages where scrolling should reveal, pin or animate content, and counters that run when seen."
avoidWhen: "Task-focused app screens, long reading text, or content that must be visible without scrolling."
tags: [scroll, animation, motion, reveal, sticky, parallax, counter, snap, pinned, marquee, svg, footer, 3d]
related: [cards, pagination]
specs:
  Element: Any block, inside the page or a scrolling container
  Base class: ui-scroll-fx, plus ui-scroll-snap for snapping panels and ui-scroll-curtain for the curtain footer
  Variants: --zoom-out, --blur-in, --stack, --shrink-header, --tilt-in, --mask-reveal, count up, snap, --sideways, --mask-zoom, --scrub, --fill, --marquee, --draw, curtain, --depth, --parallax
  Pinned effects: --pin wrapper (--ui-scroll-pin screens tall) with a sticky __stage
  Scroll root: the page, or the nearest scrolling ancestor
  JavaScript: scroll-effects.js (writes scroll progress to --ui-scroll-p)
  Hook: data-ui-scroll-fx="enter | leave | root | stack | count | pin | marquee"
  Keyboard: Native scrolling; snap panels are focusable
  Reduced motion: Final state, no movement
layout: padded
previewHeight: 1180
source: https://www.instagram.com/ale.uiux/
credit: Ideas from "Scroll Styles 2: 8 more ways to animate on scroll" by ale.uiux (1 to 8) and an "8 scroll effects and the names your AI understands" reel (9 to 16); original implementations
updated: 2026-12-06
---
## Usage {#usage}

Add the class for the look and `data-ui-scroll-fx` for how progress is measured. The script finds the scroll root (the page, or the nearest ancestor that scrolls), measures each element and writes a number from 0 to 1 to `--ui-scroll-p`. The CSS turns that number into the effect, so you can write your own effects with the same variable.

Counters take `data-ui-count-to`, and optional `data-ui-count-decimals`, `data-ui-count-prefix` and `data-ui-count-suffix`. Write the final value as the text, too: that is what shows without JavaScript. Bars fill to `--ui-scroll-bar`.

**Pinned effects** (9 to 12, 14 and 16) use a tall wrapper, `ui-scroll-fx--pin` with `data-ui-scroll-fx="pin"`, around a sticky `ui-scroll-fx__stage`. The stage stays put while the wrapper scrolls past, and progress runs from 0 to 1 during that time. Set `--ui-scroll-pin` to change the wrapper's height in screens (default 3). Inside a pin, `.ui-scroll-fx__step` children take turns getting `data-active`, and `data-ui-scroll-value` numbers count with the progress (they take the same decimals and suffix attributes as counters). Scroll text fill splits `ui-scroll-fx__words` into words for you. Path drawing needs `pathLength="1"` on the path, and the marker follows it with `offset-path`.

The **marquee** needs each `ui-scroll-fx__row` to hold its content twice, so it can loop. It moves only while you scroll, faster the faster you scroll, and glides to a stop. `data-ui-marquee-speed` (px per second) adds a constant drift; if you use it, add a pause button, because content that moves on its own for more than five seconds must be pausable. **Parallax** stacks absolutely placed `ui-scroll-fx__plx` layers in a `ui-scroll-fx--parallax` scene. Give each layer `--plx` from 0 (moves with the page) to 1 (stays put): far layers get high values, near layers low ones, so they drift apart as the scene scrolls away. Keep it to a hero or a header; whole pages of parallax are tiring. The **curtain footer** needs no script: put the page in `ui-scroll-curtain` and the footer after it as `ui-scroll-curtain__footer`.

For a full-page snap, put `scroll-snap-type: y mandatory` on `html` and use the panel class on each section. All colours come from the theme tokens.

## Variants {#variants}

| Variant | Class | Hook value | Progress |
| --- | --- | --- | --- |
| Zoom out | `ui-scroll-fx--zoom-out` | `leave` | 0 at rest, 1 when it has scrolled away |
| Blur in | `ui-scroll-fx--blur-in` | `enter` (default) | 0 below the fold, 1 when it is a little way up |
| Snap | `ui-scroll-snap` + `__panel` | none, CSS only | |
| Stacking | `ui-scroll-fx--stack` | `stack` | 1 when the next card covers it; set `--_i` (0, 1, 2…) to fan the cards |
| Shrink header | `ui-scroll-fx--shrink-header` | `root` | scroll distance over `data-ui-scroll-distance` (default 120 px) |
| Tilt in | `ui-scroll-fx--tilt-in` | `enter` | as Blur in |
| Count up | `ui-scroll-fx` + `__count`, `__bar` | `count` | numbers in `data-ui-count-to` count up once in view |
| Mask reveal | `ui-scroll-fx--mask-reveal` | `enter` | as Blur in |
| Pinned horizontal scroll | `--pin --sideways` + `__track` | `pin` | the track slides from its start to its end |
| Text mask zoom | `--pin --mask-zoom` + `__mask`, `__scene` | `pin` | the letters grow; the scene fades in after 60% |
| Image sequence scrub | `--pin --scrub` + `__object`, `__step` | `pin` | the object turns 320°; one step per third |
| Scroll text fill | `--pin --fill` + `__words` | `pin` | words fill one after another |
| Velocity marquee | `--marquee` + `__row` | `marquee` | rows run with scroll speed and glide to a stop |
| SVG path drawing | `--pin` + `__path`, `__marker` | `pin` | the line draws and values count up |
| Curtain footer reveal | `ui-scroll-curtain` + `__footer` | none, CSS only | |
| Z-axis depth scroll | `--pin --depth` + `__layer` (`--z`) | `pin` | the camera passes `--_layers` layers |
| Parallax | `ui-scroll-fx--parallax` + `__plx` layers (`--plx`) | `leave` | 0 at rest, 1 when the scene has scrolled away; far layers lag more |

Scroll inside each phone in the preview to see the effect.

## Accessibility {#accessibility}

- Under `prefers-reduced-motion` every reveal shows its final state, zoom out and stacking stay still, and counters show their value at once. The shrinking header still compacts, because it changes layout rather than moving things.
- Without JavaScript, everything shows its final state: the effects only ever start from content that is already readable.
- Counters keep the real value in the text; while they count, a screen reader may read a passing number, so don't put the only copy of key figures in a counter.
- A snap scroller that is not the page needs `tabindex="0"` and an `aria-label`, so keyboard users can focus and scroll it.
- Pinned effects turn into plain blocks under `prefers-reduced-motion`: the sideways row scrolls by hand, depth layers stack, text and paths show in full, and the marquee stands still.
- Text mask zoom and the marquee hide their decorative letters from screen readers and carry the words in an `aria-label` instead; scroll text fill does the same once it has split the words.
- Effects are scroll-linked, not timed, so they never run on their own and never block reading. A marquee given `data-ui-marquee-speed` does move on its own, so give it a pause button (WCAG 2.2.2).

## Sources {#sources}

- [WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [MDN: CSS scroll snap](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap)
- [WCAG 2.2: Understanding Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
