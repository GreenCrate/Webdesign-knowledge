/* Scroll effects: writes scroll progress (0 to 1) to --ui-scroll-p on [data-ui-scroll-fx] elements.
   Kinds: enter (reveals), leave (zoom out), root (shrink header), stack, count, pin (a tall wrapper with a sticky
   __stage: progress runs while the stage is pinned) and marquee (rows run with scroll velocity). */
(() => {
  const els = [...document.querySelectorAll('[data-ui-scroll-fx]')];
  if (!els.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // Nearest scrolling ancestor, or null for the page itself.
  const scrollRoot = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(n).overflowY)) return n;
    }
    return null;
  };
  // Layout position in document coordinates; ignores transforms, so effects don't feed back into the measurement.
  const docTop = (el) => {
    let y = 0;
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop + (n !== el ? n.clientTop : 0);
    return y;
  };
  const view = (root) => root
    ? { h: root.clientHeight, st: root.scrollTop, top: docTop(root) + root.clientTop + root.scrollTop }
    : { h: innerHeight, st: scrollY, top: scrollY };
  const topIn = (el, v) => docTop(el) - v.top;

  // Count up
  const fmt = (n, to) => {
    const d = +(to.dataset.uiCountDecimals || 0);
    return (to.dataset.uiCountPrefix || '') + n.toFixed(d) + (to.dataset.uiCountSuffix || '');
  };
  const count = (el) => {
    el.dataset.uiCountState = 'running';
    const nums = [...el.querySelectorAll('[data-ui-count-to]')];
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / 1200);
      const e = 1 - Math.pow(1 - t, 3);
      nums.forEach((n) => { n.textContent = fmt(+n.dataset.uiCountTo * e, n); });
      if (t < 1) requestAnimationFrame(tick); else el.dataset.uiCountState = 'done';
    };
    requestAnimationFrame(tick);
  };

  // Scroll text fill: wrap each word of __words in a span numbered --i, so words can fill one after another.
  document.querySelectorAll('.ui-scroll-fx__words:not([data-ui-split])').forEach((w) => {
    const words = w.textContent.trim().split(/\s+/);
    w.setAttribute('data-ui-split', '');
    w.setAttribute('aria-label', words.join(' '));
    w.innerHTML = words.map((t, i) => `<span aria-hidden="true" style="--i:${i}">${t}</span>`).join(' ');
    w.closest('[data-ui-scroll-fx]')?.style.setProperty('--_n', words.length);
  });

  const items = els.map((el) => ({ el, kind: el.dataset.uiScrollFx || 'enter', root: scrollRoot(el) }));
  if (!reduce.matches) items.filter((i) => i.kind === 'count').forEach(({ el }) => {
    el.dataset.uiCountState = 'waiting';
    el.querySelectorAll('[data-ui-count-to]').forEach((n) => { n.textContent = fmt(0, n); });
  });

  const update = ({ el, kind, root }) => {
    const v = view(root);
    const top = topIn(el, v);
    let p;
    if (kind === 'root') p = clamp(v.st / (+el.dataset.uiScrollDistance || 120));
    else if (kind === 'leave') p = reduce.matches ? 0 : clamp(-top / (el.offsetHeight * .9));
    else if (kind === 'pin') {
      // Progress while the sticky stage is pinned; the wrapper is --ui-scroll-pin screens tall.
      el.style.setProperty('--ui-scroll-vh', `${v.h}px`);
      p = reduce.matches ? 1 : clamp(-top / Math.max(1, el.offsetHeight - v.h));
      const steps = el.querySelectorAll('.ui-scroll-fx__step');
      const at = Math.min(steps.length - 1, Math.floor(p * steps.length));
      steps.forEach((s, i) => s.toggleAttribute('data-active', i === at));
      el.querySelectorAll('[data-ui-scroll-value]').forEach((n) => { n.textContent = fmt(+n.dataset.uiScrollValue * p, n); });
    } else if (kind === 'marquee') return;
    else if (kind === 'stack') {
      const next = el.nextElementSibling?.matches('[data-ui-scroll-fx="stack"]') ? el.nextElementSibling : null;
      p = reduce.matches || !next ? 0 : clamp((top + el.offsetHeight - topIn(next, v)) / el.offsetHeight);
    } else {
      p = reduce.matches ? 1 : clamp((v.h - top) / (v.h * .45));
      if (kind === 'count' && el.dataset.uiCountState === 'waiting' && top < v.h * .85) count(el);
    }
    el.style.setProperty('--ui-scroll-p', p.toFixed(3));
  };

  // Marquee: rows move with scroll speed and glide to a stop; rows alternate direction.
  // data-ui-marquee-speed (px/s) adds a constant drift: pair it with a pause button (WCAG 2.2.2).
  const marquees = items.filter((i) => i.kind === 'marquee');
  if (marquees.length && !reduce.matches) {
    let last = performance.now(), boost = 0;
    const lastSt = new Map();
    marquees.forEach((m) => { m.x = 0; m.rows = [...m.el.querySelectorAll('.ui-scroll-fx__row')]; lastSt.set(m, view(m.root).st); });
    const loop = (now) => {
      const dt = Math.min(64, now - last) / 1000; last = now;
      marquees.forEach((m) => {
        const st = view(m.root).st;
        boost = Math.min(1200, boost * .9 + Math.abs(st - lastSt.get(m)) * 6);
        lastSt.set(m, st);
        m.x += ((+m.el.dataset.uiMarqueeSpeed || 0) + boost) * dt;
        m.rows.forEach((r, i) => {
          const half = r.scrollWidth / 2 || 1;
          const x = m.x % half;
          r.style.setProperty('--ui-scroll-x', `${i % 2 ? x - half : -x}px`);
        });
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  let queued = false;
  const run = () => { queued = false; items.forEach(update); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new Set(items.map((i) => i.root || window)).forEach((r) => r.addEventListener('scroll', queue, { passive: true }));
  addEventListener('resize', queue);
  reduce.addEventListener?.('change', queue);
  run();
})();
