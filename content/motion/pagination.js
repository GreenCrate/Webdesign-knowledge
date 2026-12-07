/* Pagination: carousel pagers, stories, load more, infinite scroll and page numbers. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const smooth = () => (reduce.matches ? 'auto' : 'smooth');

  // Carousel + pager (dots, pill, counter, thumbs) ---------------------------
  document.querySelectorAll('[data-ui-carousel]').forEach((root) => {
    const track = root.querySelector('.ui-carousel__track');
    const slides = [...track.children];
    const n = slides.length;
    slides.forEach((s, i) => { s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${i + 1} of ${n}`); });
    const pager = root.querySelector('.ui-pager');
    let buttons = [...(pager?.querySelectorAll('[data-ui-carousel-to]') || [])];
    if (pager && !buttons.length && (pager.matches('.ui-pager--dots, .ui-pager--pill'))) {
      buttons = slides.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.uiCarouselTo = i; b.setAttribute('aria-label', `Show slide ${i + 1} of ${n}`);
        pager.appendChild(b); return b;
      });
    }
    const go = (i) => { const s = slides[Math.max(0, Math.min(n - 1, i))]; track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: smooth() }); };
    let current = -1;
    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let i = 0; slides.forEach((s, k) => { if (Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid) < Math.abs(slides[i].offsetLeft + slides[i].offsetWidth / 2 - mid)) i = k; });
      if (i === current) return;
      current = i;
      buttons.forEach((b) => b.setAttribute('aria-current', String(+b.dataset.uiCarouselTo === i)));
      root.querySelectorAll('[data-ui-carousel-count]').forEach((o) => { o.innerHTML = `${i + 1} <span>/ ${n}</span>`; o.setAttribute('aria-label', `Slide ${i + 1} of ${n}`); });
      root.querySelectorAll('[data-ui-carousel-prev]').forEach((b) => { b.disabled = i === 0; });
      root.querySelectorAll('[data-ui-carousel-next]').forEach((b) => { b.disabled = i === n - 1; });
      const thumb = buttons[i]; if (thumb && pager.matches('.ui-pager--thumbs')) pager.scrollTo({ left: thumb.offsetLeft - pager.clientWidth / 2 + thumb.offsetWidth / 2, behavior: smooth() });
    };
    buttons.forEach((b) => b.addEventListener('click', () => go(+b.dataset.uiCarouselTo)));
    root.querySelectorAll('[data-ui-carousel-prev]').forEach((b) => b.addEventListener('click', () => go(current - 1)));
    root.querySelectorAll('[data-ui-carousel-next]').forEach((b) => b.addEventListener('click', () => go(current + 1)));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(current + (e.key === 'ArrowRight' ? 1 : -1)); } });
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update);
    update();
  });

  // Stories: auto-advancing slides with progress bars ------------------------
  document.querySelectorAll('[data-ui-stories]').forEach((root) => {
    const slides = [...root.querySelectorAll('.ui-stories__slide')];
    const bars = root.querySelector('.ui-stories__bars');
    const dur = (+root.dataset.uiStoriesDuration || 5) * 1000;
    root.style.setProperty('--_dur', dur + 'ms');
    bars.innerHTML = slides.map(() => '<span></span>').join('');
    const segs = [...bars.children];
    const toggle = root.querySelector('.ui-stories__toggle');
    let i = 0, timer = 0, left = dur, started = 0;
    const paused = () => root.hasAttribute('data-paused');
    const schedule = (ms) => { clearTimeout(timer); started = Date.now(); left = ms; if (!paused()) timer = setTimeout(() => show(i + 1), ms); };
    const show = (k) => {
      i = (k + slides.length) % slides.length;
      slides.forEach((s, j) => { s.toggleAttribute('data-current', j === i); s.inert = j !== i; });
      segs.forEach((b, j) => { b.toggleAttribute('data-seen', j < i); b.removeAttribute('data-current'); });
      void bars.offsetWidth; // restart the fill animation
      segs[i].setAttribute('data-current', '');
      schedule(dur);
    };
    const setPaused = (p) => {
      if (p === paused()) return;
      root.toggleAttribute('data-paused', p);
      toggle.setAttribute('aria-label', p ? 'Play stories' : 'Pause stories');
      toggle.innerHTML = p ? '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z"/></svg>' : '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z"/></svg>';
      if (p) { clearTimeout(timer); left -= Date.now() - started; } else schedule(Math.max(200, left));
    };
    root.querySelector('.ui-stories__nav--prev').addEventListener('click', () => show(i - 1));
    root.querySelector('.ui-stories__nav--next').addEventListener('click', () => show(i + 1));
    toggle.addEventListener('click', () => { root.dataset.userPaused = paused() ? '' : '1'; setPaused(!paused()); });
    // Hold to pause (press and hold anywhere), and pause while keyboard focus is inside
    root.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, a')) setPaused(true); });
    root.addEventListener('pointerup', () => { if (!root.dataset.userPaused) setPaused(false); });
    root.addEventListener('focusin', () => setPaused(true));
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget) && !root.dataset.userPaused) setPaused(false); });
    show(0);
    if (reduce.matches) { root.dataset.userPaused = '1'; setPaused(true); }
  });

  // Load more: reveals the next batch of pre-rendered items ------------------
  document.querySelectorAll('[data-ui-loadmore]').forEach((root) => {
    const step = +root.dataset.uiLoadmore || 4;
    const items = [...root.querySelectorAll('.ui-feed__item')];
    const btn = root.querySelector('.ui-loadmore__btn');
    const status = root.querySelector('.ui-loadmore__status');
    let shown = Math.min(step, items.length);
    const render = () => {
      items.forEach((it, k) => { it.hidden = k >= shown; });
      status.textContent = `Showing ${shown} of ${items.length}`;
      btn.hidden = shown >= items.length;
    };
    btn.addEventListener('click', () => {
      const first = shown;
      shown = Math.min(items.length, shown + step);
      render();
      for (let k = first; k < shown; k++) items[k].setAttribute('data-new', '');
      items[first].tabIndex = -1; items[first].focus(); // move focus to the first new item
      if (shown >= items.length) status.textContent = `All ${items.length} shown`;
    });
    render();
  });

  // Infinite scroll: loads the next batch when the end comes into view -------
  document.querySelectorAll('[data-ui-infinite]').forEach((root) => {
    const step = +root.dataset.uiInfinite || 4;
    const feed = root.querySelector('[role="feed"]');
    const items = [...feed.querySelectorAll('.ui-feed__item')];
    const status = root.querySelector('.ui-infinite__status');
    let shown = Math.min(step, items.length), busy = false;
    items.forEach((it, k) => { it.setAttribute('aria-posinset', k + 1); it.setAttribute('aria-setsize', items.length); it.tabIndex = 0; it.hidden = k >= shown; });
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting) || busy || shown >= items.length) return;
      busy = true; root.setAttribute('aria-busy', 'true'); feed.setAttribute('aria-busy', 'true'); status.textContent = 'Loading more';
      setTimeout(() => { // stands in for a network request
        const first = shown;
        shown = Math.min(items.length, shown + step);
        for (let k = first; k < shown; k++) { items[k].hidden = false; items[k].setAttribute('data-new', ''); }
        busy = false; root.removeAttribute('aria-busy'); feed.removeAttribute('aria-busy');
        status.textContent = shown >= items.length ? "You're all caught up" : '';
        if (shown >= items.length) io.disconnect();
      }, 500);
    }, { root: root.matches('.ui-infinite') ? root : null, rootMargin: '0px 0px 80px 0px' });
    io.observe(status);
  });

  // Page numbers with ellipsis -----------------------------------------------
  const ICON = { prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>' };
  // 1 … 4 5 6 … 20: first, last, current ±1; a lone gap of one page shows the page instead of "…"
  const pages = (cur, total) => {
    const keep = new Set([1, total, cur - 1, cur, cur + 1].filter((p) => p >= 1 && p <= total));
    const out = []; let last = 0;
    [...keep].sort((a, b) => a - b).forEach((p) => { if (p - last === 2) out.push(last + 1); else if (p - last > 2) out.push('…'); out.push(p); last = p; });
    return out;
  };
  document.querySelectorAll('[data-ui-pagination]').forEach((nav) => {
    const total = +nav.dataset.uiPages || 1;
    const href = nav.dataset.uiHref || '?page={n}';
    let cur = +nav.dataset.uiPage || 1;
    const link = (p, html, label, extra = '') => `<li><a href="${href.replace('{n}', p)}" data-page="${p}" aria-label="${label}"${extra}>${html}</a></li>`;
    const render = (focusPage) => {
      nav.querySelector('ol').innerHTML =
        link(Math.max(1, cur - 1), ICON.prev, 'Previous page', cur === 1 ? ' aria-disabled="true" tabindex="-1"' : '') +
        pages(cur, total).map((p) => (p === '…' ? '<li><span aria-hidden="true">…</span></li>' : link(p, p, `Page ${p}`, p === cur ? ' aria-current="page"' : ''))).join('') +
        link(Math.min(total, cur + 1), ICON.next, 'Next page', cur === total ? ' aria-disabled="true" tabindex="-1"' : '');
      if (focusPage) nav.querySelector(`a[data-page="${focusPage}"]:not([aria-label$="page"])`)?.focus();
    };
    // In a server-rendered site the links just navigate; the demo re-renders in place instead.
    if (nav.matches('[data-ui-pagination="demo"]')) {
      nav.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-page]'); if (!a) return;
        e.preventDefault(); cur = +a.dataset.page; render(cur);
        nav.dispatchEvent(new CustomEvent('ui-page', { detail: { page: cur }, bubbles: true }));
      });
    }
    render();
  });
})();
