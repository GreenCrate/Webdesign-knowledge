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
      if (e.key === 'Escape' && root.hasAttribute('data-open')) { setOpen(false); main.focus(); }
    });
    items.inert = true;
  });
})();
