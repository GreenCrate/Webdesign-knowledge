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
      if (focus && open) (nav.querySelector('[data-ui-sidenav-filter]') || nav.querySelector('.ui-sidenav__level:not([inert]) [aria-current="page"], :not(.ui-sidenav__level) > li > [aria-current="page"]') || nav.querySelector('a, button'))?.focus({ preventScroll: true });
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

    // Drill-down: [data-ui-sidenav-drill] opens its sub-level; the back button returns.
    shell.querySelectorAll('.ui-sidenav__levels').forEach((levels) => {
      const root = levels.querySelector('.ui-sidenav__level--root');
      const sub = levels.querySelector('.ui-sidenav__level--sub');
      const opener = levels.querySelector('[data-ui-sidenav-drill]');
      const go = (deeper) => {
        levels.toggleAttribute('data-level', deeper);
        if (deeper) levels.setAttribute('data-level', 'sub');
        root.inert = deeper; sub.inert = !deeper;
        opener?.setAttribute('aria-expanded', String(deeper));
        (deeper ? sub.querySelector('a, button') : opener)?.focus({ preventScroll: true });
      };
      sub.inert = true;
      opener?.addEventListener('click', () => go(true));
      sub.querySelector('.ui-sidenav__back')?.addEventListener('click', () => go(false));
      levels.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' && levels.hasAttribute('data-level')) go(false); });
    });

    // Search: the field filters the links by their text.
    const filter = nav.querySelector('[data-ui-sidenav-filter]');
    if (filter) {
      const items = [...nav.querySelectorAll('.ui-sidenav__list > li')];
      const empty = nav.querySelector('.ui-sidenav__empty');
      filter.addEventListener('input', () => {
        const q = filter.value.trim().toLowerCase();
        let shown = 0;
        items.forEach((li) => { const hit = li.textContent.toLowerCase().includes(q); li.hidden = !hit; if (hit) shown += 1; });
        if (empty) empty.textContent = shown ? '' : `No matches for "${filter.value.trim()}"`;
      });
    }

    // Switches inside the menu (role="switch" buttons) flip aria-checked.
    nav.querySelectorAll('button[role="switch"]').forEach((sw) => sw.addEventListener('click', () => sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'))));

    // Edge swipe (data-swipe): drag from the edge to pull the menu out, or drag the open menu back.
    if (shell.hasAttribute('data-swipe')) {
      const edge = shell.querySelector('.ui-sidenav-shell__edge');
      let start = null;
      const width = () => nav.offsetWidth;
      const down = (e) => {
        if (e.button > 0) return;
        start = { x: e.clientX, open: shell.hasAttribute('data-open'), moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      };
      const move = (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        if (!start.moved && Math.abs(dx) < 6) return;
        start.moved = true;
        shell.setAttribute('data-dragging', '');
        const w = width();
        const x = Math.max(0, Math.min(w, (start.open ? w : 0) + dx));
        start.x2 = x;
        nav.inert = false;
        nav.style.transform = `translateX(${x - w}px)`;
        if (scrim) { scrim.hidden = false; scrim.style.opacity = String(x / w); }
      };
      const up = () => {
        if (!start) return;
        const was = start; start = null;
        shell.removeAttribute('data-dragging');
        nav.style.transform = '';
        if (scrim) scrim.style.opacity = '';
        if (was.moved) setOpen(was.x2 > width() / 2, { focus: false }); else sync();
      };
      [edge, nav].forEach((el) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => { if (el === nav && !shell.hasAttribute('data-open')) return; down(e); });
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      });
      nav.addEventListener('click', (e) => { if (shell.hasAttribute('data-dragging')) e.preventDefault(); }, true);
    }

    sync();
  });
})();

// Glass rail: expand toggle, staggered labels and a sliding active indicator for [data-ui-sidenav-glass].
(() => {
  const ms = (el) => {
    const v = getComputedStyle(el).getPropertyValue('--ui-duration').trim();
    const n = parseFloat(v) || 0;
    return v.endsWith('ms') ? n : n * 1000;
  };
  document.querySelectorAll('[data-ui-sidenav-glass]:not([data-ui-ready])').forEach((nav) => {
    nav.setAttribute('data-ui-ready', '');
    const toggle = nav.querySelector('.ui-sidenav-glass__toggle');
    const list = nav.querySelector('.ui-sidenav-glass__list');
    const links = [...nav.querySelectorAll('.ui-sidenav-glass__link')];
    nav.querySelectorAll('.ui-sidenav-glass__label').forEach((l, i) => l.style.setProperty('--i', i));

    // One pill that slides to the current link.
    const pill = document.createElement('li');
    pill.className = 'ui-sidenav-glass__indicator';
    pill.setAttribute('aria-hidden', 'true');
    pill.setAttribute('role', 'presentation');
    pill.setAttribute('data-instant', '');
    list?.prepend(pill);
    const place = () => {
      const cur = links.find((a) => a.getAttribute('aria-current') === 'page');
      pill.toggleAttribute('data-visible', !!cur);
      if (!cur) return;
      const li = cur.closest('li');
      pill.style.setProperty('--_y', `${li.offsetTop}px`);
      pill.style.setProperty('--_h', `${li.offsetHeight}px`);
    };
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => pill.removeAttribute('data-instant')));
    if (list && 'ResizeObserver' in window) new ResizeObserver(place).observe(list);

    const sync = () => {
      const open = nav.hasAttribute('data-expanded');
      toggle?.setAttribute('aria-expanded', String(open));
      toggle?.setAttribute('aria-label', open ? 'Collapse sidebar' : 'Expand sidebar');
    };
    let timer;
    toggle?.addEventListener('click', () => {
      clearTimeout(timer);
      if (nav.hasAttribute('data-expanded')) {
        // Keep labels inline while they fade, then turn them back into tooltips.
        nav.setAttribute('data-collapsing', '');
        nav.removeAttribute('data-expanded');
        timer = setTimeout(() => nav.removeAttribute('data-collapsing'), ms(nav) * 2.4);
      } else {
        nav.removeAttribute('data-collapsing');
        nav.setAttribute('data-expanded', '');
      }
      sync();
    });
    links.forEach((link) => {
      link.addEventListener('click', () => {
        links.forEach((a) => a.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'page');
        place();
      });
    });
    sync();
  });
})();

// Liquid rail: one blob marks the current link; its leading edge moves first and the trailing edge follows, so it stretches.
(() => {
  document.querySelectorAll('[data-ui-sidenav-liquid]:not([data-ui-ready])').forEach((nav) => {
    nav.setAttribute('data-ui-ready', '');
    const list = nav.querySelector('.ui-sidenav-liquid__list');
    const links = [...nav.querySelectorAll('.ui-sidenav-liquid__link')];
    const blob = document.createElement('li');
    blob.className = 'ui-sidenav-liquid__blob';
    blob.setAttribute('aria-hidden', 'true');
    blob.setAttribute('role', 'presentation');
    blob.setAttribute('data-instant', '');
    list.prepend(blob);
    let last = null;
    const place = () => {
      const cur = links.find((a) => a.getAttribute('aria-current') === 'page');
      if (!cur) return;
      const li = cur.closest('li');
      const top = li.offsetTop;
      const bottom = list.offsetHeight - top - li.offsetHeight;
      const down = last !== null && top > last;
      blob.style.setProperty('--_lead', down ? '420ms' : '220ms');
      blob.style.setProperty('--_trail', down ? '220ms' : '420ms');
      blob.style.setProperty('--_top', `${top}px`);
      blob.style.setProperty('--_bottom', `${bottom}px`);
      last = top;
    };
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => blob.removeAttribute('data-instant')));
    links.forEach((a) => a.addEventListener('click', (e) => {
      if (a.getAttribute('href') === '#') e.preventDefault();
      links.forEach((l) => l.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
      place();
    }));
  });
})();
