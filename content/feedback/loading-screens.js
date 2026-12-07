// Loading screens: watches aria-valuenow (0 to 100) on every .ui-loader and writes --ui-loader-p, the
// [data-ui-loader-value] counters, the [data-ui-loader-msg] message (steps, then the done text), the
// [data-ui-loader-scramble] text and data-state="done". The mini game ([data-ui-loader-game]) jumps on press.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#_';

  const update = (el) => {
    const v = Math.max(0, Math.min(100, Number(el.getAttribute('aria-valuenow')) || 0));
    const done = v >= 100;
    el.style.setProperty('--ui-loader-p', String(v / 100));
    el.querySelectorAll('[data-ui-loader-value]').forEach((n) => { n.firstChild.nodeValue = String(Math.round(v)); });
    const msg = el.querySelector('[data-ui-loader-msg]');
    if (msg) {
      const steps = (msg.dataset.uiLoaderMsg || '').split('|').filter(Boolean);
      const text = done ? msg.dataset.uiLoaderDone : steps[Math.min(steps.length - 1, Math.floor((v / 100) * steps.length))];
      if (text && msg.textContent !== text) msg.textContent = text;
    }
    el.querySelectorAll('[data-ui-loader-scramble]').forEach((n) => {
      const final = n.dataset.uiLoaderScramble;
      if (done || reduce.matches) { n.textContent = done ? final : final.replace(/\S/g, '·'); return; }
      const k = Math.floor((final.length * v) / 100);
      n.textContent = final.slice(0, k) + [...final.slice(k)].map((c) => (c === ' ' ? ' ' : CHARS[(Math.random() * CHARS.length) | 0])).join('');
    });
    el.setAttribute('aria-valuetext', done ? (msg?.dataset.uiLoaderDone || 'Done') : `${Math.round(v)} percent`);
    if (done) el.setAttribute('data-state', 'done'); else el.removeAttribute('data-state');
    el.removeAttribute('aria-busy');
    if (!done) el.setAttribute('aria-busy', 'true');
  };

  // The game: obstacles run while playing; a jump clears them; touching one resets the score.
  const game = (field) => {
    const runner = field.querySelector('.ui-loader__runner');
    const score = field.closest('.ui-loader').querySelector('[data-ui-loader-score]');
    let points = 0; let last = 0; let idle; let frame;
    const stop = () => { field.removeAttribute('data-playing'); cancelAnimationFrame(frame); };
    const tick = (t) => {
      if (!field.hasAttribute('data-playing')) return;
      if (t - last > 100) { points += 1; last = t; if (score) score.textContent = String(points).padStart(4, '0'); }
      const r = runner.getBoundingClientRect();
      const hit = [...field.querySelectorAll('.ui-loader__obstacle')].some((o) => { const b = o.getBoundingClientRect(); return b.left < r.right - 4 && b.right > r.left + 4 && b.top < r.bottom - 4; });
      if (hit && !field.hasAttribute('data-hit')) { points = 0; field.setAttribute('data-hit', ''); setTimeout(() => field.removeAttribute('data-hit'), 400); }
      frame = requestAnimationFrame(tick);
    };
    field.addEventListener('click', () => {
      if (!field.hasAttribute('data-playing')) { field.setAttribute('data-playing', ''); frame = requestAnimationFrame(tick); }
      if (!runner.hasAttribute('data-jump')) { runner.setAttribute('data-jump', ''); setTimeout(() => runner.removeAttribute('data-jump'), 420); }
      clearTimeout(idle); idle = setTimeout(stop, 8000); // stops on its own after 8 seconds without a jump
    });
  };

  document.querySelectorAll('.ui-loader:not([data-ui-ready])').forEach((el) => {
    el.setAttribute('data-ui-ready', '');
    update(el);
    new MutationObserver(() => update(el)).observe(el, { attributes: true, attributeFilter: ['aria-valuenow'] });
    el.querySelectorAll('[data-ui-loader-game]').forEach(game);
  });
})();
