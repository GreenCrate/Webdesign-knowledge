---
title: Overlays
description: Content shown above the page, such as dialogs, drawers, popovers, tooltips and dropdown menus.
icon: overlay
order: 7
---
Overlays must manage focus: move it in when they open, keep it inside while modal, close on <kbd>Escape</kbd> and return it to the trigger when they close. The native `<dialog>` element does most of this for you.
