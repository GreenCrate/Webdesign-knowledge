/* Button effects: pointer tracking, magnetic pull, ripple, toggle, progress and success states. */
(() => {
  if (window.__uiBtnfx) return; // safe to load twice
  window.__uiBtnfx = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Announce state changes from a polite live region next to the button
  const say = (b, msg) => {
    let live = b.nextElementSibling;
    if (!live || !live.matches('.ui-btnfx-live')) { live = document.createElement('span'); live.className = 'ui-btnfx-live ui-visually-hidden'; live.setAttribute('role', 'status'); b.after(live); }
    live.textContent = msg;
  };
  const pos = (el, e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, r }; };

  // Pointer position for liquid fill and spotlight (--_x, --_y)
  document.querySelectorAll('.ui-btnfx--liquid, .ui-btnfx--spotlight').forEach((b) => {
    const set = (e) => { const { x, y } = pos(b, e); b.style.setProperty('--_x', x + 'px'); b.style.setProperty('--_y', y + 'px'); };
    b.addEventListener('pointerenter', set);
    if (b.matches('.ui-btnfx--spotlight')) b.addEventListener('pointermove', set);
    b.addEventListener('pointerleave', set);
  });

  // Magnetic: pull towards the pointer within the button's area, at most 8px
  document.querySelectorAll('.ui-btnfx--magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      if (reduce.matches || e.pointerType !== 'mouse') return;
      const { x, y, r } = pos(b, e);
      b.style.setProperty('--_mx', ((x / r.width - 0.5) * 16).toFixed(1) + 'px');
      b.style.setProperty('--_my', ((y / r.height - 0.5) * 12).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--_mx'); b.style.removeProperty('--_my'); });
  });

  // Ripple from the tap point
  document.querySelectorAll('[data-ui-btnfx~="ripple"]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      if (reduce.matches) return;
      const { x, y, r } = pos(b, e);
      const s = document.createElement('span');
      s.className = 'ui-btnfx__ripple';
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--_r', Math.ceil(Math.hypot(r.width, r.height) / 6));
      b.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    });
  });

  // Toggle buttons (aria-pressed), such as Like
  document.querySelectorAll('[data-ui-btnfx~="toggle"]').forEach((b) => {
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
  });

  // Progress morph. Set el.dataset.uiProgress (0–100) from your own code; the demo hook simulates a download.
  const progress = (b, p) => {
    b.style.setProperty('--_p', p);
    const n = b.querySelector('[data-ui-btnfx-percent]');
    if (n) n.textContent = Math.round(p) + '%';
  };
  document.querySelectorAll('.ui-btnfx--progress').forEach((b) => {
    new MutationObserver(() => progress(b, +b.dataset.uiProgress || 0)).observe(b, { attributes: true, attributeFilter: ['data-ui-progress'] });
    if (!b.matches('[data-ui-btnfx~="demo"]')) return;
    b.addEventListener('click', () => {
      if (b.dataset.state === 'busy') return;
      const label = b.querySelector('.ui-btnfx__label'), original = label.dataset.text || (label.dataset.text = label.textContent);
      b.dataset.state = 'busy'; b.setAttribute('aria-busy', 'true'); say(b, 'Downloading');
      let p = 0;
      const t = setInterval(() => {
        p = Math.min(100, p + 4 + Math.random() * 8);
        b.dataset.uiProgress = p;
        if (p >= 100) {
          clearInterval(t);
          b.dataset.state = 'done'; b.removeAttribute('aria-busy'); label.textContent = 'Downloaded'; say(b, 'Download complete');
          setTimeout(() => { delete b.dataset.state; b.dataset.uiProgress = 0; label.textContent = original; }, 2200);
        }
      }, 160);
    });
  });

  // Success transition: busy, then done, then back
  document.querySelectorAll('.ui-btnfx--success[data-ui-btnfx~="demo"]').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.state) return;
      b.dataset.state = 'busy'; b.setAttribute('aria-busy', 'true'); say(b, 'Saving');
      setTimeout(() => {
        b.dataset.state = 'done'; b.removeAttribute('aria-busy'); say(b, 'Done');
        setTimeout(() => delete b.dataset.state, 2400);
      }, 900);
    });
  });
})();
