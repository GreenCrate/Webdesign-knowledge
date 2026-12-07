// Swipe actions: rows in a [data-ui-swipe-list] slide sideways to show the buttons behind them, and run one when
// dragged far enough. The "more" button, Tab and Escape do the same without a drag. Each action fires a "ui-swipe"
// event on the row ({ action, value }). [data-ui-swipe-deck] is a card stack: drag or use its buttons.
(() => {
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fire = (el, detail) => el.dispatchEvent(new CustomEvent('ui-swipe', { bubbles: true, detail }));
  // Follows one horizontal drag; leaves vertical movement to the page.
  const drag = (el, { start, move, end }) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button, a, input') || start(e) === false) return;
      const x0 = e.clientX; const y0 = e.clientY; let on = false;
      const onMove = (ev) => {
        const dx = ev.clientX - x0; const dy = ev.clientY - y0;
        if (!on) {
          if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return stop();
          if (Math.abs(dx) < 6) return;
          on = true; el.setPointerCapture?.(e.pointerId);
        }
        ev.preventDefault(); move(dx);
      };
      const stop = (ev) => {
        el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerup', stop); el.removeEventListener('pointercancel', stop);
        if (on) end(ev && ev.type === 'pointerup' ? ev.clientX - x0 : 0);
      };
      el.addEventListener('pointermove', onMove); el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
    });
  };

  document.querySelectorAll('[data-ui-swipe-list]:not([data-ui-ready])').forEach((list) => {
    list.setAttribute('data-ui-ready', '');
    const rows = () => [...list.querySelectorAll('.ui-swipe__row')];
    rows().forEach((row) => {
      const content = row.querySelector('.ui-swipe__content');
      const actions = row.querySelector('.ui-swipe__actions');
      const more = row.querySelector('.ui-swipe__more');
      const buttons = [...actions.querySelectorAll('[data-ui-swipe-action]')];
      const sign = row.dataset.side === 'start' ? 1 : -1;
      const kind = row.dataset.uiSwipe;
      const set = (x, p) => { row.style.setProperty('--ui-swipe-x', `${x}px`); row.style.setProperty('--ui-swipe-p', String(p)); };
      const openWidth = () => (row.dataset.style === 'liquid' ? 64 : actions.offsetWidth);
      const mark = (i) => buttons.forEach((b, n) => b.toggleAttribute('data-active', n === i));
      const close = () => { row.removeAttribute('data-open'); more?.setAttribute('aria-expanded', 'false'); set(0, 0); mark(-1); };
      const open = () => {
        rows().forEach((r) => { if (r !== row && r.hasAttribute('data-open')) r._uiSwipeClose(); });
        row.setAttribute('data-open', ''); more?.setAttribute('aria-expanded', 'true'); set(sign * openWidth(), 0);
      };
      row._uiSwipeClose = close;

      const collapse = () => {
        row.style.height = `${row.offsetHeight}px`; void row.offsetHeight;
        row.dataset.state = 'gone'; row.style.height = '0px';
        setTimeout(() => { row.hidden = true; fire(row, { action: 'removed' }); }, still() ? 0 : 280);
      };
      const moveFocusOff = () => { if (row.contains(document.activeElement)) (rows().find((r) => r !== row && !r.hidden && !r.dataset.state)?.querySelector('.ui-swipe__more') || list).focus?.(); };
      // Moves the row to the top of the list (or back under the pinned rows) and slides everything to its new place.
      const reorder = (pinned) => {
        const all = rows(); const before = new Map(all.map((r) => [r, r.getBoundingClientRect().top]));
        const hadFocus = row.contains(document.activeElement) ? document.activeElement : null;
        if (pinned) list.prepend(row); else { const last = [...list.querySelectorAll('.ui-swipe__row[data-pinned]')].pop(); if (last) last.after(row); else list.prepend(row); }
        hadFocus?.focus({ preventScroll: true });
        if (still()) return;
        all.forEach((r) => { const d = before.get(r) - r.getBoundingClientRect().top; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
      };
      const run = (btn) => {
        const action = btn.dataset.uiSwipeAction; const value = btn.value || btn.textContent.trim();
        if (action === 'pin') {
          const pinned = row.toggleAttribute('data-pinned');
          const name = btn.querySelector('[data-ui-swipe-label]'); if (name) name.textContent = pinned ? name.dataset.on : name.dataset.off;
          close(); reorder(pinned); fire(row, { action: pinned ? 'pin' : 'unpin' });
        } else if (action === 'snooze') {
          const badge = row.querySelector('[data-ui-swipe-value]'); if (badge) badge.textContent = value;
          row.setAttribute('data-snoozed', ''); close(); fire(row, { action, value });
        } else if (action === 'delete' && row.querySelector('.ui-swipe__undo')) {
          const hadFocus = row.contains(document.activeElement);
          close(); row.dataset.state = 'deleted'; content.inert = true;
          if (hadFocus) row.querySelector('.ui-swipe__undo-button').focus();
          count(); fire(row, { action });
        } else if (action === 'delete') {
          if (!row.hasAttribute('data-open')) set(sign * Math.max(openWidth(), Math.abs(parseFloat(row.style.getPropertyValue('--ui-swipe-x')) || 0)), 1);
          moveFocusOff(); row.dataset.state = 'leaving'; fire(row, { action });
          setTimeout(collapse, still() ? 0 : 560);
        } else { close(); fire(row, { action, value }); }
      };
      // Undo strip: counts down, waits while it is hovered or focused, then removes the row.
      const undo = row.querySelector('.ui-swipe__undo');
      const count = () => {
        clearTimeout(row._uiSwipeTimer); row.removeAttribute('data-counting');
        if (row.dataset.state !== 'deleted' || undo.matches(':hover, :focus-within')) return;
        const ms = Number(row.dataset.uiSwipeTimeout || 5000);
        row.style.setProperty('--ui-swipe-timeout', `${ms}ms`); void undo.offsetWidth; row.setAttribute('data-counting', '');
        row._uiSwipeTimer = setTimeout(() => { moveFocusOff(); collapse(); }, ms);
      };
      if (undo) {
        undo.addEventListener('pointerenter', count); undo.addEventListener('pointerleave', count);
        undo.addEventListener('focusin', count); undo.addEventListener('focusout', () => setTimeout(count));
        undo.querySelector('.ui-swipe__undo-button').addEventListener('click', () => {
          clearTimeout(row._uiSwipeTimer); row.removeAttribute('data-counting'); delete row.dataset.state; content.inert = false;
          more?.focus(); fire(row, { action: 'undo' });
        });
      }

      let from = 0;
      drag(content, {
        start: () => { if (row.dataset.state) return false; from = row.hasAttribute('data-open') ? sign * openWidth() : 0; },
        move: (dx) => {
          const limit = row.offsetWidth * 0.85; const commitAt = Math.min(row.offsetWidth * 0.55, 190);
          const d = Math.max(0, Math.min(limit, (from + dx) * sign));
          row.setAttribute('data-dragging', '');
          if (kind === 'snooze') { const w = openWidth(); mark(d < 40 ? -1 : Math.min(buttons.length - 1, Math.floor(((d - 40) / Math.max(1, w - 40)) * buttons.length))); set(sign * Math.min(d, w), Math.min(1, d / w)); }
          else set(sign * d, Math.min(1, d / commitAt));
        },
        end: () => {
          row.removeAttribute('data-dragging');
          const d = Math.abs(parseFloat(row.style.getPropertyValue('--ui-swipe-x')) || 0); const w = openWidth();
          const active = buttons.find((b) => b.hasAttribute('data-active'));
          if (kind === 'snooze') return active ? run(active) : close();
          if (Number(row.style.getPropertyValue('--ui-swipe-p')) >= 1) return run(buttons.find((b) => b.hasAttribute('data-ui-swipe-commit')) || buttons[0]);
          if (d > w / 2) open(); else close();
        },
      });
      more?.addEventListener('click', () => { if (row.hasAttribute('data-open')) close(); else { open(); buttons[0]?.focus({ preventScroll: true }); } });
      buttons.forEach((b) => b.addEventListener('click', () => run(b)));
      actions.addEventListener('focusin', () => { if (!row.hasAttribute('data-open') && !row.dataset.state) open(); });
      row.addEventListener('keydown', (e) => { if (e.key === 'Escape' && row.hasAttribute('data-open')) { close(); more?.focus(); } });
      row.addEventListener('focusout', () => setTimeout(() => { if (!row.contains(document.activeElement) && row.hasAttribute('data-open')) close(); }));
    });
    document.addEventListener('pointerdown', (e) => rows().forEach((r) => { if (r.hasAttribute('data-open') && !r.contains(e.target)) r._uiSwipeClose(); }));
    // Peek hint: plays once, the first time the row is seen.
    const hinted = list.querySelectorAll('[data-ui-swipe-hint]');
    if (hinted.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { io.unobserve(s.target); s.target.setAttribute('data-hinting', ''); } }), { threshold: 0.8 });
      hinted.forEach((r) => io.observe(r));
    }
  });

  document.querySelectorAll('[data-ui-swipe-deck]:not([data-ui-ready])').forEach((deck) => {
    deck.setAttribute('data-ui-ready', '');
    const stack = deck.querySelector('.ui-swipe-deck__stack');
    const status = deck.querySelector('[data-ui-swipe-deck-status]');
    const layout = () => [...stack.children].forEach((c, i) => {
      c.style.setProperty('--_i', String(Math.min(i, 2))); c.toggleAttribute('data-top', i === 0); c.toggleAttribute('data-rest', i > 2);
      c.setAttribute('aria-hidden', String(i !== 0));
    });
    const pose = (card, x) => {
      card.style.setProperty('--_x', `${x}px`); card.style.setProperty('--_r', `${x / 14}deg`);
      card.style.setProperty('--_like', String(Math.max(0, Math.min(1, x / 70)))); card.style.setProperty('--_pass', String(Math.max(0, Math.min(1, -x / 70))));
    };
    let busy = false;
    const send = (liked) => {
      const card = stack.firstElementChild; if (!card || busy) return;
      busy = true; card.removeAttribute('data-dragging'); pose(card, (liked ? 1 : -1) * (still() ? 0 : stack.offsetWidth * 1.6));
      if (still()) { card.style.setProperty('--_like', liked ? '1' : '0'); card.style.setProperty('--_pass', liked ? '0' : '1'); }
      card.style.opacity = still() ? '' : '0';
      const name = card.querySelector('strong')?.textContent || '';
      if (status) status.textContent = `${liked ? status.dataset.like || 'Liked' : status.dataset.pass || 'Passed'} ${name}`;
      fire(card, { action: liked ? 'like' : 'pass' });
      setTimeout(() => { card.style.transition = 'none'; stack.append(card); pose(card, 0); card.style.opacity = ''; layout(); void card.offsetWidth; card.style.transition = ''; busy = false; }, still() ? 500 : 340);
    };
    drag(stack, {
      start: (e) => { if (busy || !e.target.closest('[data-top]')) return false; },
      move: (dx) => { const c = stack.firstElementChild; c.setAttribute('data-dragging', ''); pose(c, dx); },
      end: (dx) => { const c = stack.firstElementChild; c.removeAttribute('data-dragging'); if (Math.abs(dx) > 80) send(dx > 0); else pose(c, 0); },
    });
    deck.querySelector('[data-ui-swipe-deck-like]')?.addEventListener('click', () => send(true));
    deck.querySelector('[data-ui-swipe-deck-pass]')?.addEventListener('click', () => send(false));
    layout();
  });
})();
