---
title: Loading screens
type: component
status: beta
summary: Twelve loaders driven by one progress value: progress ring, liquid fill, dot wave, morphing blob, mini game, rocket launch, text scramble, orbit, curtain reveal, progress bar, AI shimmer and pull to refresh.
useWhen: "Waits longer than a few seconds where progress is known, or a one-off moment such as first launch or an export."
avoidWhen: "Waits under a second (show nothing), short unknown waits (use a spinner) or content with a known layout (use a skeleton)."
tags: [loading, loader, progress, progressbar, splash, shimmer, animation, waiting]
related: [spinner, skeleton, alert]
specs:
  Element: <div class="ui-loader" role="progressbar" aria-valuenow="0">
  Base class: ui-loader
  Variants: ring, liquid fill, dot wave, blob, game, rocket, scramble, orbit, curtain, bar, shimmer, pull to refresh
  Modifiers: --night (dark sky), --game, --terminal, --curtain, --feed
  State: --ui-loader-p (0 to 1) and data-state="done" at 100
  JavaScript: loading-screens.js (progress to CSS, counters, messages, text scramble, mini game)
  Hooks: aria-valuenow, data-ui-loader-value, data-ui-loader-msg (steps split by |) with data-ui-loader-done, data-ui-loader-scramble, data-ui-loader-game
  Keyboard: The mini game's field is a button: Space or Enter jumps
  Reduced motion: Nothing loops, flies or scrambles; numbers, messages and the done state still change
layout: padded
previewHeight: 900
source: https://www.instagram.com/ale.uiux/
credit: Ideas from a "Loading screens, #6 makes people want to wait" reel and a "Loaders" reel by ale.uiux (spinner, typing dots and skeleton are covered by Spinner, Skeleton and the dot wave); original implementations
updated: 2026-12-06
---
## Usage {#usage}

Every loader here is the same element: a `.ui-loader` with `role="progressbar"`. Your code only updates `aria-valuenow` from 0 to 100. The script turns that into `--ui-loader-p` (0 to 1) for the CSS, writes the number into every `[data-ui-loader-value]`, picks the message from `data-ui-loader-msg` (steps split by `|`, so "Crunching numbers…|Almost there…" changes halfway), and at 100 sets `data-state="done"` and shows `data-ui-loader-done`. The done state is where each style ends with something: a check, a flood, a lift-off, a reveal.

Pick the loader by the wait. Under a second, show nothing. Up to about 10 seconds, a skeleton or a simple ring or bar. For long waits, show real progress and a message that changes, and give people something to look at or do (the mini game, the orbit). Save the big ones (rocket, curtain, blob) for moments that happen once, like a first launch or generating something, not for every page.

If you don't know the progress, keep `aria-valuenow` off for an indeterminate loader and set it to 100 when the work is done. The previews fake the progress once when they scroll into view; press Replay to run one again.

## Variants {#variants}

| Variant | What moves | Use it for |
| --- | --- | --- |
| Progress ring | A ring fills and becomes a check | Reports, exports, any task with a percentage |
| Liquid fill | A wave rises in a circle, then floods the screen | Setting up a workspace or account |
| Dot wave | Typing dots, then the answer | Chat and assistant replies |
| Morphing blob | A colour blob changes shape | Generating images, logos or text |
| Mini game | A runner jumps over blocks while the bar fills | Long waits: big downloads, first sync |
| Rocket launch | Altitude and fuel rise, then lift-off | A product's first launch or a deploy |
| Text scramble | Random letters settle into a greeting | Signing in, decrypting, unlocking |
| Orbit | Planets circle a sun | Syncing across devices |
| Curtain reveal | A brand splash lifts off the finished page | App start, the first view of a dashboard |
| Progress bar | A labelled bar with a percentage | Uploads and downloads with a known size |
| AI shimmer | A light sweeps across "Thinking…" | Waiting for an assistant's answer |
| Pull to refresh | The list waits under a spinner, then a new row arrives | Feeds and inboxes |

**Spinner**, **skeleton** and **typing dots** from the same reels already exist: see [[spinner]], [[skeleton]] and the dot wave above. The shape morph is the morphing blob.

## Accessibility {#accessibility}

- Each loader is a `role="progressbar"` with an `aria-label` that says what is loading, and `aria-valuenow` while it runs. The script adds `aria-busy="true"` until it is done and sets `aria-valuetext` to the done message at the end.
- The changing message is an `aria-live="polite"` region, so screen readers hear "Almost there" and "Your report is ready" without hearing every percent.
- Decoration (rings, waves, stars, planets, curtains) is `aria-hidden`. The scrambled text is hidden too, and the label says what happens.
- With `prefers-reduced-motion`, nothing loops, flies or scrambles. The numbers and messages still change, and the done state appears without movement.
- Loops that run longer than 5 seconds next to other content need a way to stop them (WCAG 2.2.2). A loader is fine while it fills the screen; once the content is there, stop its animation. The mini game only moves after a press and stops by itself after 8 seconds without one.

## Sources {#sources}

- [MDN: ARIA progressbar role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role)
- [NN/g: Progress indicators make a slow system less insufferable](https://www.nngroup.com/articles/progress-indicators/)
- [WCAG 2.2: Understanding Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Material Design: Progress indicators](https://m3.material.io/components/progress-indicators/overview)
