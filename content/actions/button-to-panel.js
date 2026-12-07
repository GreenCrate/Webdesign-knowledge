// Button to panel: morphs [data-ui-morph] between a button and a panel of options.
(() => {
  document.querySelectorAll('[data-ui-morph]:not([data-ui-ready])').forEach((root) => {
    root.setAttribute('data-ui-ready', '');
    const trigger = root.querySelector('.ui-morph__trigger');
    const panel = root.querySelector('.ui-morph__panel');
    const options = () => [...panel.querySelectorAll('.ui-morph__option')];
    const isOpen = () => root.hasAttribute('data-open');
    const setOpen = (open, focus = true) => {
      root.toggleAttribute('data-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
      if (open) setTimeout(() => options()[0]?.focus({ preventScroll: true }), 200);
      else if (focus) trigger.focus({ preventScroll: true });
    };
    trigger.addEventListener('click', () => setOpen(true));
    // A click anywhere on the header (title or close button) closes the panel; the close button stays the keyboard route.
    panel.querySelector('.ui-morph__head')?.addEventListener('click', () => setOpen(false));
    panel.addEventListener('click', (e) => {
      const opt = e.target.closest('.ui-morph__option');
      if (!opt) return;
      root.dispatchEvent(new CustomEvent('ui-morph:select', { bubbles: true, detail: { option: opt } }));
      setOpen(false);
    });
    root.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
      const list = options();
      const i = list.indexOf(document.activeElement);
      const next = { ArrowDown: i + 1, ArrowUp: i - 1 }[e.key];
      if (next !== undefined && i > -1) { e.preventDefault(); list[(next + list.length) % list.length].focus(); }
    });
    document.addEventListener('pointerdown', (e) => { if (isOpen() && !root.contains(e.target)) setOpen(false, false); });
    panel.inert = true;
  });
})();
