// Mobile navigation: tab bars, overlays (drawer, sheet, speed dial, full-screen), swiping top tabs and command search.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Tab bar and floating pill: one current item; optional [data-ui-mnav-title] shows its name.
  $$('[data-ui-mnav-tabs]:not([data-ready])').forEach((nav) => {
    nav.dataset.ready = '';
    const btns = $$('button', nav);
    const title = nav.closest('.ui-phone')?.querySelector('[data-ui-mnav-title]');
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((o) => (o === b ? o.setAttribute('aria-current', 'page') : o.removeAttribute('aria-current')));
      nav.style.setProperty('--_i', i);
      if (title) title.textContent = b.dataset.title || b.textContent.trim();
    }));
  });

  // Overlays: [data-ui-mnav-overlay] holds a .ui-mnav__panel, toggles and an optional scrim.
  $$('[data-ui-mnav-overlay]:not([data-ready])').forEach((root) => {
    root.dataset.ready = '';
    const panel = root.querySelector('.ui-mnav__panel');
    const toggles = $$('[data-ui-mnav-toggle]', root);
    const opener = toggles.find((t) => t.hasAttribute('aria-expanded'));
    const set = (open, focus = true) => {
      root.toggleAttribute('data-open', open);
      toggles.forEach((t) => t.hasAttribute('aria-expanded') && t.setAttribute('aria-expanded', String(open)));
      panel.inert = !open;
      if (!focus) return;
      if (open) setTimeout(() => panel.querySelector('a, button, input')?.focus({ preventScroll: true }), 60);
      else opener?.focus({ preventScroll: true });
    };
    toggles.forEach((t) => t.addEventListener('click', () => set(t.dataset.uiMnavToggle === 'close' ? false : !root.hasAttribute('data-open'))));
    root.querySelector('.ui-mnav__scrim')?.addEventListener('click', () => set(false));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.hasAttribute('data-open')) { e.preventDefault(); set(false); } });
    // Choosing an item closes the menu (demo links go nowhere).
    $$('a, button', panel).forEach((el) => el.addEventListener('click', (e) => {
      if (el.matches('[data-ui-mnav-toggle]')) return;
      if (el.getAttribute('href') === '#') e.preventDefault();
      if (el.tagName === 'A') { $$('a', panel).forEach((a) => a.removeAttribute('aria-current')); el.setAttribute('aria-current', 'page'); }
      set(false);
    }));
    set(root.hasAttribute('data-open'), false);
  });

  // Top tabs: tabs and swipeable panes stay in sync.
  $$('[data-ui-mnav-toptabs]:not([data-ready])').forEach((root) => {
    root.dataset.ready = '';
    const tabs = $$('[role="tab"]', root);
    const track = root.querySelector('.ui-mnav-panes');
    const panes = $$('[role="tabpanel"]', track);
    const select = (i, scroll) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      if (scroll) track.scrollTo({ left: panes[i].offsetLeft - track.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, true));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); const j = (n + tabs.length) % tabs.length; select(j, true); tabs[j].focus();
      });
    });
    let raf;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => select(Math.round(track.scrollLeft / track.clientWidth), false)); }, { passive: true });
  });

  // Command search: filters the results list as you type.
  $$('[data-ui-mnav-search]:not([data-ready])').forEach((root) => {
    root.dataset.ready = '';
    const input = root.querySelector('input');
    const items = $$('.ui-mnav-results li', root).map((li) => ({ li, a: li.querySelector('a'), text: li.textContent.trim() }));
    const empty = root.querySelector('.ui-mnav-results__empty');
    const status = root.querySelector('[role="status"]');
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const run = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      items.forEach(({ li, a, text }) => {
        const at = text.toLowerCase().indexOf(q);
        li.hidden = q && at < 0;
        if (!li.hidden) n++;
        a.innerHTML = '<span>' + (q && at >= 0 ? esc(text.slice(0, at)) + '<mark>' + esc(text.slice(at, at + q.length)) + '</mark>' + esc(text.slice(at + q.length)) : esc(text)) + '</span>';
      });
      if (empty) empty.hidden = n > 0;
      if (status) status.textContent = q ? `${n} result${n === 1 ? '' : 's'}` : '';
    };
    input.addEventListener('input', run);
    run();
  });
})();
