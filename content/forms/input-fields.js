// Input fields: behaviour for the password, search, validation, one-time code, stepper, tags and date mask patterns.
// Each pattern is found by its data-ui-* hook; the floating label needs no script.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const once = (el) => (el.hasAttribute('data-ui-ready') ? false : (el.setAttribute('data-ui-ready', ''), true));

  // 02 Password: show/hide and a rough strength score (length and variety).
  $$('[data-ui-password]').forEach((box) => {
    if (!once(box)) return;
    const input = box.querySelector('input');
    const toggle = box.querySelector('.ui-input__btn');
    const meter = box.parentElement.querySelector('.ui-strength');
    const msg = meter?.nextElementSibling;
    toggle?.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
    const words = ['', 'Weak password', 'Fair password', 'Good password', 'Strong password'];
    const rate = () => {
      const v = input.value;
      let s = 0;
      if (v.length >= 8) s++;
      if (v.length >= 12) s++;
      if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
      if (/\d/.test(v)) s++;
      if (/[^A-Za-z0-9]/.test(v)) s++;
      const level = v ? Math.max(1, Math.min(4, s)) : 0;
      if (meter) meter.dataset.level = level;
      if (msg) { msg.dataset.level = level; msg.textContent = words[level]; }
    };
    input.addEventListener('input', rate);
    rate();
  });

  // 03 Search suggestions: ARIA combobox with a listbox; matches are highlighted.
  $$('[data-ui-combo]').forEach((combo) => {
    if (!once(combo)) return;
    const input = combo.querySelector('[role="combobox"]');
    const list = combo.querySelector('[role="listbox"]');
    const items = (combo.dataset.uiCombo || '').split(',').map((s) => s.trim()).filter(Boolean);
    let active = -1;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const open = (on) => { list.hidden = !on; input.setAttribute('aria-expanded', String(on)); if (!on) { active = -1; input.removeAttribute('aria-activedescendant'); } };
    const render = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) return open(false);
      const hits = items.filter((i) => i.toLowerCase().includes(q)).slice(0, 6);
      list.innerHTML = hits.length
        ? hits.map((h, n) => { const at = h.toLowerCase().indexOf(q); return `<li role="option" id="${list.id}-${n}" aria-selected="false">${esc(h.slice(0, at))}<mark>${esc(h.slice(at, at + q.length))}</mark>${esc(h.slice(at + q.length))}</li>`; }).join('')
        : '<li class="ui-combo__empty" role="option" aria-disabled="true">No matches</li>';
      active = -1;
      open(true);
    };
    const move = (d) => {
      const opts = $$('[role="option"]:not([aria-disabled])', list);
      if (!opts.length) return;
      active = (active + d + opts.length) % opts.length;
      opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
      input.setAttribute('aria-activedescendant', opts[active].id);
      opts[active].scrollIntoView({ block: 'nearest' });
    };
    const pick = (li) => { input.value = li.textContent; open(false); input.focus(); };
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); list.hidden ? render() : move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick($$('[role="option"]:not([aria-disabled])', list)[active]); }
      else if (e.key === 'Escape') open(false);
    });
    list.addEventListener('mousedown', (e) => { const li = e.target.closest('[role="option"]:not([aria-disabled])'); if (li) { e.preventDefault(); pick(li); } });
    input.addEventListener('blur', () => setTimeout(() => open(false), 100));
  });

  // 04 Inline validation: checks once the person has typed a little, and again on blur.
  $$('[data-ui-validate]').forEach((box) => {
    if (!once(box)) return;
    const input = box.querySelector('input');
    const msg = box.parentElement.querySelector('.ui-field__hint');
    let touched = false;
    const check = (final) => {
      const v = input.value.trim();
      if (!v || (!final && !touched && v.length < 4)) { box.removeAttribute('data-valid'); input.removeAttribute('aria-invalid'); if (msg) msg.textContent = msg.dataset.hint || ''; return; }
      touched = true;
      const ok = input.checkValidity();
      box.dataset.valid = String(ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (msg) msg.textContent = ok ? (msg.dataset.ok || 'Looks good') : (msg.dataset.bad || input.validationMessage);
    };
    if (msg) msg.dataset.hint = msg.textContent;
    input.addEventListener('input', () => check(false));
    input.addEventListener('blur', () => check(true));
  });

  // 05 One-time code: typing moves on, Backspace moves back, pasting fills every box.
  $$('[data-ui-otp]').forEach((set) => {
    if (!once(set)) return;
    const boxes = $$('input', set);
    const status = set.parentElement.querySelector('.ui-field__hint');
    const done = () => {
      const full = boxes.every((b) => b.value);
      set.toggleAttribute('data-complete', full);
      if (full && status) status.textContent = `Code ${boxes.map((b) => b.value).join('')} entered`;
    };
    const fill = (start, text) => {
      const digits = text.replace(/\D/g, '').split('');
      digits.forEach((d, i) => { if (boxes[start + i]) boxes[start + i].value = d; });
      boxes[Math.min(start + digits.length, boxes.length - 1)].focus();
      done();
    };
    boxes.forEach((b, i) => {
      b.addEventListener('input', () => {
        const v = b.value.replace(/\D/g, '');
        if (v.length > 1) return fill(i, v);
        b.value = v;
        if (v && boxes[i + 1]) boxes[i + 1].focus();
        done();
      });
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !b.value && boxes[i - 1]) { boxes[i - 1].focus(); boxes[i - 1].value = ''; e.preventDefault(); done(); }
        if (e.key === 'ArrowLeft' && boxes[i - 1]) boxes[i - 1].focus();
        if (e.key === 'ArrowRight' && boxes[i + 1]) boxes[i + 1].focus();
      });
      b.addEventListener('paste', (e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); });
      b.addEventListener('focus', () => b.select());
    });
  });

  // 06 Stepper: buttons and arrow keys change the value within min/max; an output can show a total.
  $$('[data-ui-stepper]').forEach((st) => {
    if (!once(st)) return;
    const input = st.querySelector('input');
    const [dec, inc] = $$('button', st);
    const min = Number(input.min || 0);
    const max = Number(input.max || 99);
    const out = document.getElementById(st.dataset.uiStepper || '');
    const price = Number(out?.dataset.price || 0);
    const set = (n, dir) => {
      const v = Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
      input.value = v;
      input.setAttribute('aria-valuenow', v);
      dec.disabled = v <= min;
      inc.disabled = v >= max;
      if (out) out.textContent = `$${(v * price).toFixed(0)}`;
      if (dir) { input.style.setProperty('--_dir', dir > 0 ? '-3px' : '3px'); input.removeAttribute('data-bump'); void input.offsetWidth; input.setAttribute('data-bump', ''); }
    };
    dec.addEventListener('click', () => set(Number(input.value) - 1, -1));
    inc.addEventListener('click', () => set(Number(input.value) + 1, 1));
    input.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); set(Number(input.value) + d, d); }
      if (e.key === 'Home') { e.preventDefault(); set(min); }
      if (e.key === 'End') { e.preventDefault(); set(max); }
    });
    input.addEventListener('change', () => set(parseInt(input.value, 10)));
    set(Number(input.value));
  });

  // 07 Tags: Enter or comma turns the text into a chip, placed after the last chip and before the input.
  // Backspace in an empty field removes the chip just before it.
  $$('[data-ui-tags]').forEach((box) => {
    if (!once(box)) return;
    const input = box.querySelector('input');
    const list = box.querySelector('.ui-tags__list');
    const live = box.querySelector('[aria-live]');
    const say = (t) => { if (live) live.textContent = t; };
    const chip = (text) => {
      const t = document.createElement('li');
      t.className = 'ui-tag';
      t.innerHTML = '<span></span><button type="button">×</button>';
      t.firstChild.textContent = text;
      t.lastChild.setAttribute('aria-label', `Remove ${text}`);
      list.append(t);
      return t;
    };
    const remove = (t) => {
      const name = t.firstChild.textContent;
      t.setAttribute('data-leaving', '');
      const gone = () => { t.remove(); say(`${name} removed`); input.focus(); };
      matchMedia('(prefers-reduced-motion: reduce)').matches ? gone() : t.addEventListener('animationend', gone, { once: true });
    };
    const add = () => {
      const v = input.value.replace(/,/g, '').trim();
      if (!v) return;
      if ($$('.ui-tag > span', box).some((s) => s.textContent.toLowerCase() === v.toLowerCase())) { say(`${v} is already added`); input.value = ''; return; }
      chip(v); input.value = ''; say(`${v} added`);
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
      if (e.key === 'Backspace' && !input.value) { const last = $$('.ui-tag:not([data-leaving])', box).pop(); if (last) remove(last); }
    });
    input.addEventListener('blur', add);
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('.ui-tag button');
      if (btn) remove(btn.parentElement); else if (!e.target.closest('.ui-tag')) input.focus();
    });
  });

  // 08 Date mask: digits only, slashes added as you type (DD / MM / YYYY).
  $$('[data-ui-mask="date"]').forEach((box) => {
    if (!once(box)) return;
    const input = box.querySelector('input');
    const msg = box.parentElement.querySelector('.ui-field__hint');
    input.addEventListener('input', () => {
      const d = input.value.replace(/\D/g, '').slice(0, 8);
      const parts = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean);
      input.value = parts.join(' / ');
      if (d.length === 8) {
        const [dd, mm, yy] = [+d.slice(0, 2), +d.slice(2, 4), +d.slice(4)];
        const date = new Date(yy, mm - 1, dd);
        const ok = date.getFullYear() === yy && date.getMonth() === mm - 1 && date.getDate() === dd;
        box.dataset.valid = String(ok);
        input.setAttribute('aria-invalid', String(!ok));
        if (msg) msg.textContent = ok ? date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : 'That date does not exist';
      } else { box.removeAttribute('data-valid'); input.removeAttribute('aria-invalid'); if (msg) msg.textContent = 'Day / month / year'; }
    });
  });
})();
