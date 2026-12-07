---
title: Button effects
type: component
status: beta
summary: Twelve button interactions in four groups (hover, motion, reveal and feedback), from a magnetic pull and liquid fill to a progress morph and success tick.
useWhen: "One or two hero calls to action that should feel alive on hover, press or completion."
avoidWhen: "Every button on a page, dense toolbars and forms, where motion distracts."
tags: [button, hover, animation, micro-interaction, ripple, progress, feedback]
related: [button, button-to-panel, gooey-menu]
specs:
  Element: <button>
  Base class: ui-btnfx (48 px tall pill), --primary for the filled style
  Hover: --magnetic, --liquid, --press
  Motion: --morph, --elastic, --chase
  Reveal: --roll, ripple (data-ui-btnfx="ripple"), --split
  Feedback: --spotlight, --progress, --success
  JavaScript: button-effects.js (magnetic, liquid, spotlight, ripple, toggle and the feedback states)
  Hook: data-ui-btnfx = ripple, toggle, demo
  Keyboard: Enter and Space (native)
  Reduced motion: No movement; states switch instantly
layout: padded
previewHeight: 760
source: https://www.instagram.com/faros.agency/
credit: Idea from "12 Creative Button Interactions" by faros.agency; original implementation
updated: 2026-12-06
---
## Usage {#usage}

Start from `<button class="ui-btnfx">` and add one effect modifier. Add `ui-btnfx--primary` for the filled accent style. All colours come from the theme tokens, so the effects follow every palette, theme and mode.

Pick one or two effects per product and use them consistently. Effects that move the button (magnetic, elastic) suit a single call to action, not every button on the page.

## Variants {#variants}

| Group | Effect | How |
| --- | --- | --- |
| Hover | Magnetic | `ui-btnfx--magnetic`; the script pulls it up to 8 px towards a mouse pointer |
| | Liquid fill | `ui-btnfx--liquid`; the fill grows from where the pointer came in |
| | 3D press | `ui-btnfx--press`, best with `--primary` |
| Motion | Morphing | `ui-btnfx--morph` with a `ui-btnfx__label` and an arrow icon; give it a fixed `width` |
| | Elastic | `ui-btnfx--elastic`; add `data-ui-btnfx="toggle"` and `aria-pressed` for a Like button |
| | Border chase | `ui-btnfx--chase` |
| Reveal | Text roll | `ui-btnfx--roll` with `<span class="ui-btnfx__roll" data-text="Label"><span>Label</span></span>` |
| | Ripple | `data-ui-btnfx="ripple"` on any `ui-btnfx` |
| | Split reveal | `ui-btnfx--split` with two `ui-btnfx__part` spans around an icon |
| Feedback | Spotlight | `ui-btnfx--spotlight` |
| | Progress morph | `ui-btnfx--progress`; set `data-state="busy"` and update `data-ui-progress` (0 to 100), then `data-state="done"` |
| | Success transition | `ui-btnfx--success`; set `data-state="busy"`, then `"done"` |

The demo buttons for progress and success carry `data-ui-btnfx="demo"`, which fakes the work on click. In an app, leave that out and set the states from your own code when the real request runs.

## Accessibility {#accessibility}

- Every effect is a real `<button>` with its text visible to assistive technology. Icons are `aria-hidden`; the text-roll copy uses `content: attr(data-text) / ""` so it isn't read twice.
- Hover effects also run on keyboard focus, and the focus outline sits outside the button so no effect hides it.
- Progress and success set `aria-busy` while working and announce "Downloading", "Download complete", "Saving" and "Done" through a polite status region.
- The Like toggle uses `aria-pressed`, so its state is read out, not only shown by the filled heart.
- Under `prefers-reduced-motion`, movement stops: no magnetic pull, jelly, chase, ripple or rolling, and states switch instantly. Colour changes still show the state.
- 48 px height keeps every effect a comfortable touch target.

## Sources {#sources}

- [WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [WCAG 2.2: Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
