// Site looks: a theme (style) and a colour palette (colours) apply to the whole site and combine freely,
// on top of the light/dark switch. window.__uiLooks comes from scripts/site-looks.mjs.
// Saved in localStorage "ui:theme" and "ui:palette"; nothing saved = no theme + Ultraviolet.
(() => {
  const data = window.__uiLooks;
  if (!data) return;
  const root = document.documentElement;
  const base = new URL('../', document.currentScript?.src || location.href);
  const get = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage off */ } };
  try { localStorage.removeItem('ui:look'); } catch { /* old single-look key */ }
  const valid = (list, id) => (list.some((x) => x.id === id) ? id : '');
  const state = { theme: valid(data.themes, get('ui:theme')), palette: valid(data.palettes, get('ui:palette')) };
  if (state.palette === data.defaultPalette) state.palette = '';
  const dark = () => root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  const css = (id) => new URL(`data/components/${id}.css`, base).href;
  // Glass themes draw through the glass shader (content/themes/glass-shader.js) where it runs: load it once per page.
  // Touch screens (phones, tablets) get a lighter site: no glass shader and no live card thumbnails, which together
  // ran mobile Safari out of memory and made it reload the page while scrolling (see static/custom.css).
  const lite = matchMedia('(pointer: coarse)').matches;
  const glassGl = (doc, theme) => {
    if (lite || !/-glass$/.test(theme || '') || doc.querySelector('script[data-ui-glass-gl]')) return;
    const s = doc.createElement('script'); s.src = new URL('data/components/glass-shader.js', base).href; s.setAttribute('data-ui-glass-gl', ''); doc.body.append(s);
  };

  // Component previews are same-origin frames: they get the palette, the mode and (unless they show a theme of their own) the theme.
  const styleFrame = (f) => {
    let doc;
    try { doc = f.contentDocument; } catch { return; }
    const html = doc?.documentElement;
    if (!html || !doc.head || !doc.querySelector('link[href*="assets/tokens.css"]')) return;
    if (!html.hasAttribute('data-ui-own')) html.setAttribute('data-ui-own', [html.getAttribute('data-theme') || '', html.getAttribute('data-mode') || ''].join('|'));
    const [ownTheme, ownMode] = html.getAttribute('data-ui-own').split('|');
    doc.querySelectorAll('link[data-ui-look]').forEach((n) => n.remove());
    const theme = ownTheme || state.theme;
    const palette = state.palette || data.defaultPalette;
    // Only what this look needs: the dark values in dark mode, a palette other than the default (the tokens are the default), the theme.
    const isDark = Boolean(ownMode || dark());
    const files = [...(isDark ? data.modes.map((m) => m.id) : []), ...(palette !== data.defaultPalette ? [palette] : []), ...(theme && !ownTheme ? [theme] : [])];
    files.forEach((id) => { const l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = css(id); l.setAttribute('data-ui-look', ''); doc.head.append(l); });
    html.setAttribute('data-palette', palette);
    theme ? html.setAttribute('data-theme', theme) : html.removeAttribute('data-theme');
    isDark ? html.setAttribute('data-mode', ownMode || 'dark') : html.removeAttribute('data-mode');
    // No glass shader in frames: each would be its own WebGL context, and a page of thumbnails would start dozens
    // (WebKit keeps 16 and mobile Safari runs out of memory). Frames keep the CSS glass; the page itself draws the shader.
  };
  const styleFrames = () => document.querySelectorAll('iframe').forEach(styleFrame);

  // The site's own copy of a palette or theme is one file under assets/looks/, loaded when it is picked
  // (the saved look's files are already in <head>, see scripts/site-looks.mjs). Palette first, then theme.
  const lookCss = () => Promise.all(['palette', 'theme'].map((kind) => {
    const id = state[kind];
    const old = document.head.querySelector(`link[data-ui-look-css="${kind}"]`);
    const href = id ? new URL(`assets/looks/${id}.css`, base).href : '';
    if (old && old.href === href) return null;
    if (!id) { old?.remove(); return null; }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-ui-look-css', kind);
    const done = new Promise((res) => { link.onload = link.onerror = () => { old?.remove(); res(); }; });
    const theme = document.head.querySelector('link[data-ui-look-css="theme"]');
    kind === 'palette' && theme ? theme.before(link) : document.head.append(link);
    return done;
  }));
  const apply = async () => {
    await lookCss();
    const on = state.theme || state.palette;
    root.toggleAttribute('data-ui-site-look', !!on);
    state.theme ? root.setAttribute('data-ui-site-theme', state.theme) : root.removeAttribute('data-ui-site-theme');
    state.palette ? root.setAttribute('data-ui-site-palette', state.palette) : root.removeAttribute('data-ui-site-palette');
    styleFrames();
    if (document.body) glassGl(document, state.theme);
    document.dispatchEvent(new CustomEvent('ui-look:change'));
  };
  const set = (kind, id) => {
    state[kind] = kind === 'palette' && id === data.defaultPalette ? '' : id;
    put(`ui:${kind}`, state[kind]);
    apply();
  };
  apply();
  window.addEventListener('storage', (e) => {
    if (e.key === 'ui:theme' || e.key === 'ui:palette') { state[e.key.slice(3)] = e.newValue || ''; apply(); }
  });
  // Previews follow the light/dark switch.
  new MutationObserver(styleFrames).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', styleFrames);

  const setMode = (m) => {
    const input = document.querySelector(`.theme-switch input[value="${m}"]`);
    if (input) { input.click(); return; }
    root.dataset.theme = m;
    try { localStorage.setItem('wiki:theme', m); } catch { /* storage off */ }
  };

  const ready = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn());
  ready(() => {
    // Phone menu: a tap outside the drawer, a link in it or Escape closes it (the engine only toggles it from its button).
    const closeNav = () => {
      if (!document.body.classList.contains('nav-open')) return;
      document.body.classList.remove('nav-open');
      document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    };
    document.addEventListener('click', (e) => { if (!e.target.closest('.sidebar, .menu-toggle') || e.target.closest('.sidebar a')) closeNav(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
    document.querySelectorAll('iframe').forEach((f) => f.addEventListener('load', () => styleFrame(f)));
    styleFrames();
    // Card thumbnails are live demos: each one loads when its card comes near the viewport, not all at once, and
    // stays loaded. Unloading them off screen made WebKit's memory climb on every scroll pass (a new document each
    // time a card came back) until mobile Safari reloaded the page.
    const thumbs = lite ? [] : document.querySelectorAll('iframe[data-src]');
    const start = (f) => { f.src = f.dataset.src; f.removeAttribute('data-src'); };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }), { rootMargin: '300px' });
      thumbs.forEach((f) => io.observe(f));
    } else thumbs.forEach(start);

    const pal = (id) => data.palettes.find((p) => p.id === (id || data.defaultPalette));
    const dot = (colors) => `<span class="look-dot" aria-hidden="true" style="background:linear-gradient(135deg, ${colors.join(', ')})"></span>`;
    const themeTitle = () => data.themes.find((t) => t.id === state.theme)?.title || 'Default';
    const item = (kind, id, title, colors) => `<button type="button" role="menuitemradio" data-kind="${kind}" data-id="${id}" aria-checked="false">${colors ? dot(colors) : '<span class="look-dot look-dot--style" aria-hidden="true"></span>'}<span>${title}</span></button>`;

    // Quick switcher in the top bar: one theme and one palette.
    const bar = document.querySelector('.topbar');
    if (bar) {
      const wrap = document.createElement('div');
      wrap.className = 'look-switch';
      wrap.innerHTML = `<button type="button" class="look-switch__btn" aria-haspopup="menu" aria-expanded="false" aria-controls="look-menu"><span class="look-switch__dot"></span><span class="look-switch__name"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button>
<div class="look-menu" id="look-menu" role="menu" aria-label="Site look" hidden>
  <div role="group" aria-labelledby="look-g-themes"><p class="look-menu__label" id="look-g-themes">Theme</p>${item('theme', '', 'Default')}${data.themes.map((t) => item('theme', t.id, t.title)).join('')}</div>
  <div role="group" aria-labelledby="look-g-palettes"><p class="look-menu__label" id="look-g-palettes">Colour palette</p>${[...data.palettes].sort((a, b) => (b.id === data.defaultPalette) - (a.id === data.defaultPalette)).map((p) => item('palette', p.id, p.id === data.defaultPalette ? `${p.title} (default)` : p.title, p.swatch)).join('')}</div>
  <button type="button" class="look-menu__reset">Reset to default</button>
</div>`;
      const sw = bar.querySelector('.theme-switch');
      sw ? bar.insertBefore(wrap, sw) : bar.append(wrap);
      const btn = wrap.querySelector('.look-switch__btn');
      const menu = wrap.querySelector('.look-menu');
      const items = [...menu.querySelectorAll('[role="menuitemradio"]')];
      const reset = menu.querySelector('.look-menu__reset');
      const all = [...items, reset];
      const sync = () => {
        const p = pal(state.palette);
        btn.querySelector('.look-switch__dot').innerHTML = dot(p.swatch);
        const name = `${themeTitle() === 'Default' ? '' : `${themeTitle()} · `}${p.title}`;
        btn.querySelector('.look-switch__name').textContent = name;
        btn.setAttribute('aria-label', `Site look: ${themeTitle()} theme, ${p.title} palette`);
        items.forEach((i) => i.setAttribute('aria-checked', String(i.dataset.id === (i.dataset.kind === 'theme' ? state.theme : (state.palette || data.defaultPalette)))));
        reset.hidden = !(state.theme || state.palette);
      };
      const open = (on, focus) => {
        menu.hidden = !on;
        btn.setAttribute('aria-expanded', String(on));
        if (on && focus) (items.find((i) => i.getAttribute('aria-checked') === 'true') || items[0]).focus();
      };
      btn.addEventListener('click', () => open(menu.hidden, true));
      items.forEach((i) => i.addEventListener('click', () => set(i.dataset.kind, i.dataset.id)));
      reset.addEventListener('click', () => { set('theme', ''); set('palette', ''); open(false); btn.focus(); });
      menu.addEventListener('keydown', (e) => {
        const vis = all.filter((x) => !x.hidden);
        const n = vis.indexOf(document.activeElement);
        const k = { ArrowDown: n + 1, ArrowUp: n - 1, Home: 0, End: vis.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault();
        vis[(k + vis.length) % vis.length].focus();
      });
      wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
      document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) open(false); });
      document.addEventListener('ui-look:change', sync);
      sync();
    }

    // "Apply to site" on theme, palette and mode pages: each sets only its own layer.
    const here = location.pathname.replace(/index\.html$/, '');
    const match = (x) => here.endsWith(`/${x.url}`) || here === `/${x.url}`;
    const head = document.querySelector('.page-head');
    const t = data.themes.find(match);
    const p = data.palettes.find(match);
    const m = data.modes.find(match);
    if (head && (t || p || m)) {
      const box = document.createElement('div');
      box.className = 'look-apply';
      box.innerHTML = `<button type="button" class="look-apply__btn" aria-pressed="false"></button><button type="button" class="look-apply__reset"></button><span class="look-apply__note" role="status"></span>`;
      head.append(box);
      const applyBtn = box.querySelector('.look-apply__btn');
      const undo = box.querySelector('.look-apply__reset');
      const note = box.querySelector('.look-apply__note');
      const kind = t ? 'theme' : p ? 'palette' : 'mode';
      const x = t || p || m;
      const isOn = () => (kind === 'theme' ? state.theme === x.id : kind === 'palette' ? (state.palette || data.defaultPalette) === x.id : dark());
      const sync = () => {
        const on = isOn();
        applyBtn.setAttribute('aria-pressed', String(on));
        applyBtn.innerHTML = `${p ? dot(p.swatch) : ''}${on ? `${x.title} is on for the site` : kind === 'mode' ? 'Switch the site to dark' : 'Apply to site'}`;
        undo.textContent = kind === 'theme' ? 'Back to the default theme' : kind === 'palette' ? 'Back to Ultraviolet' : 'Back to light';
        undo.hidden = !on || (kind === 'palette' && x.id === data.defaultPalette);
        const other = kind === 'theme' ? `Palette: ${pal(state.palette).title}` : kind === 'palette' ? `Theme: ${themeTitle()}` : '';
        box.dataset.other = other;
      };
      applyBtn.addEventListener('click', () => {
        if (kind === 'mode') setMode('dark'); else set(kind, x.id);
        note.textContent = `${x.title} is on for the whole site.`;
        sync();
      });
      undo.addEventListener('click', () => {
        if (kind === 'mode') setMode('light'); else set(kind, '');
        note.textContent = undo.textContent; applyBtn.focus();
        sync();
      });
      document.addEventListener('ui-look:change', sync);
      new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      sync();
    }
  });
})();

// Component pages: viewport switch, code tabs, copy buttons, auto-sized examples.
(() => {
  const stage = document.querySelector('.playground-stage');
  // Tell the demo which width was picked, so device frames can look like a phone, a tablet or a desktop window.
  const setMode = (frame, w) => frame.contentWindow?.postMessage({ uiPreview: w === '768' ? 'tablet' : '' }, '*');
  const current = () => document.querySelector('.viewport-switch [aria-pressed="true"]')?.dataset.width || '';
  stage?.querySelector('iframe')?.addEventListener('load', (e) => setMode(e.target, current()));
  document.querySelectorAll('.viewport-switch button').forEach((btn, _, all) => {
    btn.addEventListener('click', () => {
      all.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const w = btn.dataset.width;
      const frame = stage?.querySelector('iframe');
      if (!frame) return;
      frame.style.width = w ? `${w}px` : '100%';
      setMode(frame, btn.dataset.width);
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
