// Kebab popover: menu button whose dots fly to the menu icons. Enhances [data-ui-kebab].
(() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-ui-kebab]:not([data-ui-ready])').forEach((root) => {
    root.setAttribute('data-ui-ready', '');
    const btn = root.querySelector('.ui-kebab__button');
    const menu = root.querySelector('[role="menu"]');
    const items = () => [...menu.querySelectorAll('[role="menuitem"]')];
    const dots = [...root.querySelectorAll('.ui-kebab__dot')];
    let timer;

    const resetDots = () => dots.forEach((d) => { d.style.transform = ''; d.style.background = ''; });
    const open = (focusLast = false) => {
      clearTimeout(timer);
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      const list = items();
      const done = () => { root.dataset.state = 'open'; resetDots(); (focusLast ? list.at(-1) : list[0])?.focus(); };
      if (reduce()) return done();
      root.dataset.state = 'flying';
      // Move each dot onto the icon of the matching item.
      dots.forEach((dot, i) => {
        const icon = list[i]?.querySelector('.ui-kebab__icon');
        if (!icon) return;
        const a = dot.getBoundingClientRect();
        const b = icon.getBoundingClientRect();
        dot.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px)`;
        dot.style.background = getComputedStyle(icon).backgroundColor;
      });
      timer = setTimeout(done, 320);
    };
    const close = (focus = true) => {
      clearTimeout(timer);
      root.dataset.state = 'closed';
      resetDots();
      btn.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
      if (focus) btn.focus();
    };
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';

    btn.addEventListener('click', () => (isOpen() ? close() : open()));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(e.key === 'ArrowUp'); }
    });
    menu.addEventListener('keydown', (e) => {
      const list = items();
      const i = list.indexOf(document.activeElement);
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (next !== undefined) { e.preventDefault(); list[(next + list.length) % list.length].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') close(false);
    });
    menu.addEventListener('click', (e) => {
      const item = e.target.closest('[role="menuitem"]');
      if (!item) return;
      root.dispatchEvent(new CustomEvent('ui-kebab:select', { bubbles: true, detail: { item } }));
      close();
    });
    document.addEventListener('pointerdown', (e) => { if (isOpen() && !root.contains(e.target)) close(false); });
  });
})();
