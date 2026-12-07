// Gooey menu: toggles [data-ui-gooey]; options are inert while closed.
(() => {
  document.querySelectorAll('[data-ui-gooey]:not([data-ui-ready])').forEach((root) => {
    root.setAttribute('data-ui-ready', '');
    const main = root.querySelector('.ui-gooey__main');
    const items = root.querySelector('.ui-gooey__items');
    const setOpen = (open) => {
      root.toggleAttribute('data-open', open);
      main.setAttribute('aria-expanded', String(open));
      items.inert = !open;
      if (open) items.querySelector('button')?.focus({ preventScroll: true });
    };
    main.addEventListener('click', () => setOpen(!root.hasAttribute('data-open')));
    root.addEventListener('keydown', (e) => {
      if (!root.hasAttribute('data-open')) return;
      if (e.key === 'Escape') { setOpen(false); main.focus(); return; }
      // Arrow keys move between the options, whichever way the menu opens.
      const list = [...items.querySelectorAll('button')];
      const i = list.indexOf(document.activeElement);
      const up = root.classList.contains('ui-gooey--up') ? 1 : -1;
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: up, ArrowDown: -up }[e.key];
      if (step && i > -1) { e.preventDefault(); list[(i + step + list.length) % list.length].focus(); }
    });
    items.addEventListener('click', (e) => {
      const item = e.target.closest('button');
      if (!item) return;
      root.dispatchEvent(new CustomEvent('ui-gooey:select', { bubbles: true, detail: { item } }));
      setOpen(false);
      main.focus();
    });
    document.addEventListener('pointerdown', (e) => { if (root.hasAttribute('data-open') && !root.contains(e.target)) setOpen(false); });
    items.inert = true;
  });
})();
