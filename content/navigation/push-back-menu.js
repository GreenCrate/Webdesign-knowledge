// Push back menu: [data-ui-pushback] with [data-ui-pushback-toggle] buttons.
(() => {
  document.querySelectorAll('[data-ui-pushback]:not([data-ui-ready])').forEach((root) => {
    root.setAttribute('data-ui-ready', '');
    const menu = root.querySelector('.ui-pushback__menu');
    const page = root.querySelector('.ui-pushback__page');
    const toggles = root.querySelectorAll('[data-ui-pushback-toggle]');
    const setOpen = (open) => {
      root.toggleAttribute('data-open', open);
      menu.inert = !open;
      [...page.children].forEach((el) => { el.inert = open; });
      toggles.forEach((t) => { t.setAttribute('aria-expanded', String(open)); t.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });
      if (open) setTimeout(() => menu.querySelector('a')?.focus({ preventScroll: true }), 120);
      else toggles[0]?.focus({ preventScroll: true });
    };
    toggles.forEach((t) => t.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!root.hasAttribute('data-open')); }));
    page.addEventListener('click', () => { if (root.hasAttribute('data-open')) setOpen(false); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.hasAttribute('data-open')) setOpen(false); });
    menu.inert = true;
  });
})();
