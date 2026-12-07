---
title: Overlays
description: Dialogs and menus that open over or within the page: modals, a command palette, a fold down menu and a kebab popover.
icon: overlay
order: 8
---
Overlays must manage focus: move it in when they open, keep it inside while modal, close on <kbd>Escape</kbd> and return it to the trigger when they close. The native `<dialog>` element does most of this for you.
