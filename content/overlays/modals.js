// Modals: [data-ui-modal-open="<id>"] opens the .ui-modal with that id, [data-ui-modal-close] inside it closes it.
// Opens with showModal(), or inside a .ui-modal-host with show() while the rest of the host is inert.
// Closing waits for the exit transition, then closes the dialog and returns focus to the button that opened it.
(() => {
  const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const panelOf = (m) => m.querySelector('.ui-modal__panel');
  const longest = (el) => {
    const cs = getComputedStyle(el);
    const list = (v) => v.split(',').map((t) => parseFloat(t) * (t.includes('ms') ? 1 : 1000) || 0);
    const d = list(cs.transitionDuration); const w = list(cs.transitionDelay);
    return Math.max(0, ...d.map((x, i) => x + (w[i] || 0)));
  };
  const afterExit = (el) => new Promise((done) => {
    let t;
    const end = (e) => { if (e && e.target !== el) return; el.removeEventListener('transitionend', end); clearTimeout(t); done(); };
    el.addEventListener('transitionend', end);
    t = setTimeout(end, longest(el) + 60);
  });
  const setInert = (m, on) => {
    const host = m.closest('.ui-modal-host');
    if (!host) return;
    [...host.children].forEach((c) => { if (c !== m && !c.contains(m)) c.inert = on; });
  };
  // Where the button is, relative to the panel: the zoom origin and the morph clip.
  const measure = (m, trigger) => {
    if (!trigger) return;
    const kind = m.dataset.uiModal;
    const p = panelOf(m).getBoundingClientRect();
    const b = trigger.getBoundingClientRect();
    if (kind === 'zoom') {
      m.style.setProperty('--ui-modal-x', `${b.left + b.width / 2 - p.left}px`);
      m.style.setProperty('--ui-modal-y', `${b.top + b.height / 2 - p.top}px`);
    }
    if (kind === 'morph') {
      m.style.setProperty('--ui-modal-t', `${b.top - p.top}px`);
      m.style.setProperty('--ui-modal-r', `${p.right - b.right}px`);
      m.style.setProperty('--ui-modal-b', `${p.bottom - b.bottom}px`);
      m.style.setProperty('--ui-modal-l', `${b.left - p.left}px`);
    }
  };

  function open(m, trigger) {
    if (m.dataset.state === 'open') { if (m.dataset.uiModal === 'banner') autoClose(m); return; }
    const blocking = m.dataset.uiModal !== 'banner';
    m._uiTrigger = trigger;
    clearTimeout(m._uiTimer);
    if (m.tagName === 'DIALOG') {
      if (!m.open) {
        if (blocking && !m.closest('.ui-modal-host')) m.showModal();
        else { m.show(); if (blocking) { setInert(m, true); m.setAttribute('aria-modal', 'true'); } }
      }
    } else m.hidden = false;
    measure(m, trigger);
    void panelOf(m).offsetWidth; // start the transition from the closed state
    m.dataset.state = 'open';
    if (m.dataset.uiModal === 'morph' && trigger) trigger.style.visibility = 'hidden';
    if (blocking) (m.querySelector('[autofocus]') || panelOf(m).querySelector(FOCUSABLE) || panelOf(m)).focus({ preventScroll: true });
    else autoClose(m);
  }

  async function close(m) {
    if (m.dataset.state !== 'open') return;
    clearTimeout(m._uiTimer);
    const trigger = m._uiTrigger;
    const hadFocus = m.contains(document.activeElement);
    measure(m, trigger);
    delete m.dataset.state;
    await afterExit(panelOf(m));
    if (m.dataset.state === 'open') return; // opened again meanwhile
    if (m.tagName === 'DIALOG') m.close(); else m.hidden = true;
    setInert(m, false);
    if (trigger) trigger.style.visibility = '';
    if (trigger && (hadFocus || m.dataset.uiModal !== 'banner')) trigger.focus({ preventScroll: true });
  }

  // A banner leaves on its own after a few seconds, but waits while it is hovered or focused.
  const autoClose = (m) => {
    const ms = Number(m.dataset.uiModalTimeout || 4000);
    clearTimeout(m._uiTimer);
    if (!m.matches(':hover, :focus-within')) m._uiTimer = setTimeout(() => close(m), ms);
  };

  document.querySelectorAll('.ui-modal:not([data-ui-ready])').forEach((m) => {
    m.setAttribute('data-ui-ready', '');
    m.addEventListener('cancel', (e) => { e.preventDefault(); close(m); });
    m.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(m); }
      // Inside a host the dialog is not in the top layer, so keep Tab inside it by hand.
      if (e.key === 'Tab' && m.getAttribute('aria-modal') === 'true') {
        const stops = [...m.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
        const first = stops[0]; const last = stops[stops.length - 1]; const at = document.activeElement;
        if (!first) e.preventDefault();
        else if (e.shiftKey && (at === first || !stops.includes(at))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
    });
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-ui-modal-close]')) close(m); });
    m.addEventListener('close', () => { delete m.dataset.state; setInert(m, false); if (m._uiTrigger) m._uiTrigger.style.visibility = ''; });
    if (m.dataset.uiModal === 'banner') {
      const panel = panelOf(m);
      panel.addEventListener('pointerenter', () => clearTimeout(m._uiTimer));
      m.addEventListener('focusin', () => clearTimeout(m._uiTimer));
      panel.addEventListener('pointerleave', () => { if (m.dataset.state === 'open') autoClose(m); });
      m.addEventListener('focusout', () => { if (m.dataset.state === 'open') setTimeout(() => autoClose(m)); });
    }
  });
  document.querySelectorAll('[data-ui-modal-open]:not([data-ui-ready])').forEach((b) => {
    b.setAttribute('data-ui-ready', '');
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => { const m = document.getElementById(b.dataset.uiModalOpen); if (m) open(m, b); });
  });
})();
