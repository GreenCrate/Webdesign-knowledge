// Command palette: <dialog data-ui-cmdk> with a filtering combobox. Opens with Cmd/Ctrl+K or [data-ui-cmdk-open].
(() => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  document.querySelectorAll('[data-ui-cmdk]:not([data-ui-ready])').forEach((dialog) => {
    dialog.setAttribute('data-ui-ready', '');
    const input = dialog.querySelector('.ui-cmdk__input');
    const options = [...dialog.querySelectorAll('[role="option"]')];
    const empty = dialog.querySelector('.ui-cmdk__empty');
    const status = dialog.querySelector('.ui-cmdk__status');
    options.forEach((o) => { o.dataset.text = o.querySelector('.ui-cmdk__label').textContent; });
    // Show the shortcut the way this platform writes it: ⌘K on Apple devices, Ctrl K elsewhere.
    const key = (dialog.dataset.shortcut || 'k').toLowerCase();
    const apple = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll(`[data-ui-cmdk-open="${dialog.id}"] .ui-cmdk__kbd, #${CSS.escape(dialog.id)} .ui-cmdk__kbd`).forEach((k) => { k.textContent = apple ? `⌘${key.toUpperCase()}` : `Ctrl ${key.toUpperCase()}`; });
    let typing;

    const visible = () => options.filter((o) => !o.hidden);
    const activate = (opt) => {
      options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
      if (opt) { input.setAttribute('aria-activedescendant', opt.id); opt.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    };
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      options.forEach((o) => {
        const text = o.dataset.text;
        const at = text.toLowerCase().indexOf(q);
        o.hidden = q !== '' && at === -1;
        const label = o.querySelector('.ui-cmdk__label');
        label.innerHTML = q && at > -1 ? `${esc(text.slice(0, at))}<mark>${esc(text.slice(at, at + q.length))}</mark>${esc(text.slice(at + q.length))}` : esc(text);
        if (!o.hidden) { o.style.setProperty('--n', n++); o.style.animation = 'none'; void o.offsetWidth; o.style.animation = ''; }
      });
      if (empty) empty.hidden = n > 0;
      if (status) status.textContent = `${n} result${n === 1 ? '' : 's'}`;
      activate(visible()[0] || null);
    };
    // Play the closing animation, then close the dialog (instantly with reduced motion).
    const close = () => {
      if (!dialog.open || dialog.hasAttribute('data-closing')) return;
      clearInterval(typing);
      if (reduce()) return dialog.close();
      dialog.setAttribute('data-closing', '');
      const done = () => { dialog.removeAttribute('data-closing'); dialog.close(); };
      dialog.addEventListener('animationend', (e) => { if (e.target === dialog) done(); }, { once: true });
      setTimeout(() => dialog.hasAttribute('data-closing') && done(), 600);
    };
    const run = (opt) => {
      if (!opt) return;
      dialog.dispatchEvent(new CustomEvent('ui-cmdk:select', { bubbles: true, detail: { option: opt } }));
      close();
    };
    const open = () => {
      if (dialog.open) return;
      dialog.removeAttribute('data-closing');
      input.value = '';
      filter();
      dialog.showModal();
      input.focus();
      const demo = dialog.dataset.demoQuery;
      if (demo && !reduce()) {
        let i = 0;
        clearInterval(typing);
        typing = setInterval(() => { input.value = demo.slice(0, ++i); filter(); if (i >= demo.length) clearInterval(typing); }, 140);
      }
    };

    input.addEventListener('input', () => { clearInterval(typing); filter(); });
    input.addEventListener('keydown', (e) => {
      const list = visible();
      const i = list.findIndex((o) => o.getAttribute('aria-selected') === 'true');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.length) activate(list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]);
      } else if (e.key === 'Enter') { e.preventDefault(); run(list[i]); }
    });
    dialog.addEventListener('click', (e) => {
      const opt = e.target.closest('[role="option"]');
      if (opt) return run(opt);
      if (e.target === dialog) close(); // backdrop
    });
    dialog.addEventListener('pointermove', (e) => { const o = e.target.closest('[role="option"]'); if (o) activate(o); });
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Escape
    dialog.addEventListener('close', () => clearInterval(typing));

    document.addEventListener('click', (e) => {
      const btn = e.target.closest(`[data-ui-cmdk-open="${dialog.id}"]`);
      if (btn) open();
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === key) { e.preventDefault(); dialog.open ? close() : open(); }
    });
  });
})();
