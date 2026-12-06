// Progressive enhancements only; every page works without JavaScript.
(() => {
  // Sidebar filter
  const input = document.getElementById('nav-filter');
  if (input) {
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      document.querySelectorAll('.nav-group[data-section]').forEach((group) => {
        let shown = 0;
        group.querySelectorAll('.nav-link[data-filter]').forEach((a) => {
          const hit = !q || a.dataset.filter.includes(q);
          a.hidden = !hit;
          if (hit) shown++;
        });
        group.hidden = q && shown === 0;
        if (q && shown) group.open = true;
      });
    });
  }

  // Remember collapsed sidebar groups
  const KEY = 'wiki:closed-groups';
  const closed = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  document.querySelectorAll('.nav-group[data-section]').forEach((g) => {
    const current = g.querySelector('.is-current');
    if (closed.has(g.dataset.section) && !current) g.open = false;
    g.addEventListener('toggle', () => {
      g.open ? closed.delete(g.dataset.section) : closed.add(g.dataset.section);
      localStorage.setItem(KEY, JSON.stringify([...closed]));
    });
  });
  // Keep the current page visible in the sidebar without scrolling the page itself.
  const sidebar = document.getElementById('sidebar');
  const cur = sidebar?.querySelector('.nav-link.is-current');
  if (cur && cur.offsetTop > sidebar.clientHeight * 0.7) sidebar.scrollTop = cur.offsetTop - sidebar.clientHeight / 2;

  // Mobile menu
  const toggle = document.querySelector('.menu-toggle');
  toggle?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  // Copy wiki-link chips
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add('copied');
        setTimeout(() => btn.classList.remove('copied'), 1400);
      } catch { /* clipboard unavailable */ }
    });
  });
})();

// Component pages: viewport switch, code tabs, copy buttons, auto-sized examples.
(() => {
  const stage = document.querySelector('.playground-stage');
  document.querySelectorAll('.viewport-switch button').forEach((btn, _, all) => {
    btn.addEventListener('click', () => {
      all.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const w = btn.dataset.width;
      const frame = stage?.querySelector('iframe');
      if (!frame) return;
      frame.style.width = w ? `${w}px` : '100%';
      w ? stage.setAttribute('data-width', w) : stage.removeAttribute('data-width');
    });
  });

  // ARIA tabs for HTML / CSS / JS
  document.querySelectorAll('.code-tabs').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(tabs[(next + tabs.length) % tabs.length]);
      });
    });
  });

  document.querySelectorAll('[data-copy-from="next"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.nextElementSibling.textContent);
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1400);
      } catch { /* clipboard unavailable */ }
    });
  });

  // Same-origin example frames grow to fit their content.
  const fit = (f) => {
    try {
      const doc = f.contentDocument;
      const stage = doc?.querySelector('.ui-demo-stage') || doc?.body;
      if (stage) f.style.height = `${Math.max(Math.ceil(stage.getBoundingClientRect().height), Number(f.dataset.minHeight) || 0)}px`;
    } catch { /* cross-origin, keep default height */ }
  };
  document.querySelectorAll('iframe[data-autosize]').forEach((f) => {
    f.addEventListener('load', () => {
      fit(f);
      try { new ResizeObserver(() => fit(f)).observe(f.contentDocument.querySelector('.ui-demo-stage') || f.contentDocument.body); } catch { /* ignore */ }
    });
    if (f.contentDocument?.readyState === 'complete') fit(f);
  });
})();
