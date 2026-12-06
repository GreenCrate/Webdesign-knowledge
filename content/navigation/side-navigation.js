// Side navigation: open/close, accordion groups and two-level sections for [data-ui-sidenav].
(() => {
  // Modes where the open menu covers or displaces the page: the page goes inert, Escape and a click on it close the menu.
  const COVERING = ['overlay', 'push', 'push-back', 'floating'];
  const CLOSABLE = [...COVERING, 'rail'];
  document.querySelectorAll('[data-ui-sidenav]:not([data-ui-ready])').forEach((shell) => {
    shell.setAttribute('data-ui-ready', '');
    const nav = shell.querySelector('.ui-sidenav');
    const main = shell.querySelector('.ui-sidenav-shell__main');
    const toggle = shell.querySelector('.ui-sidenav-shell__toggle');
    const scrim = shell.querySelector('.ui-sidenav-shell__scrim');

    const content = () => [...main.children].filter((el) => el !== scrim && !el.contains(toggle));
    const sync = () => {
      const open = shell.hasAttribute('data-open');
      const mode = shell.dataset.mode;
      const covering = COVERING.includes(mode);
      toggle?.setAttribute('aria-expanded', String(open));
      toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (scrim) scrim.hidden = !(open && CLOSABLE.includes(mode));
      // Hidden menus leave the tab order; covered pages become inert.
      nav.inert = !open && covering;
      content().forEach((el) => { el.inert = open && CLOSABLE.includes(mode); });
    };
    const setOpen = (open, { focus = true } = {}) => {
      shell.toggleAttribute('data-open', open);
      sync();
      if (focus && open) (nav.querySelector('[aria-current="page"]') || nav.querySelector('a, button'))?.focus({ preventScroll: true });
      if (focus && !open) toggle?.focus({ preventScroll: true });
      shell.dispatchEvent(new CustomEvent('ui-sidenav:toggle', { detail: { open } }));
    };

    toggle?.addEventListener('click', () => setOpen(!shell.hasAttribute('data-open')));
    scrim?.addEventListener('click', () => setOpen(false));
    shell.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && shell.hasAttribute('data-open') && CLOSABLE.includes(shell.dataset.mode)) setOpen(false);
    });
    // Re-sync when the mode changes (for example from a settings switch).
    new MutationObserver(sync).observe(shell, { attributes: true, attributeFilter: ['data-mode'] });

    // Accordion groups
    shell.querySelectorAll('.ui-sidenav__group > button[aria-controls]').forEach((btn) => {
      const sub = document.getElementById(btn.getAttribute('aria-controls'));
      const apply = () => { if (sub) sub.hidden = btn.getAttribute('aria-expanded') !== 'true'; };
      btn.addEventListener('click', () => {
        if (shell.matches(':is([data-mode="rail"], [data-mode="expanding"]):not([data-open])')) setOpen(true, { focus: false });
        btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
        apply();
      });
      apply();
    });

    // Two-level: rail buttons are tabs that pick the section panel.
    const tabs = [...shell.querySelectorAll('.ui-sidenav__rail-btn[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (!shell.hasAttribute('data-open')) setOpen(true, { focus: false });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const tab = tabs[(next + tabs.length) % tabs.length];
        select(tab);
        tab.focus();
      });
    });

    sync();
  });
})();
