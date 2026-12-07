// Tabs: the WAI-ARIA tabs pattern for every [data-ui-tabs]. Arrow keys, Home and End move and select;
// one indicator follows the selected tab (the elastic style moves its leading edge first, so it stretches).
document.querySelectorAll('[data-ui-tabs]:not([data-ui-ready])').forEach((root) => {
  root.setAttribute('data-ui-ready', '');
  const list = root.querySelector('[role="tablist"]');
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const elastic = root.dataset.style === 'elastic';
  const bar = document.createElement('span');
  bar.className = 'ui-tabs__indicator';
  bar.setAttribute('aria-hidden', 'true');
  bar.setAttribute('data-instant', '');
  list.prepend(bar);
  let lastX = null;

  const place = () => {
    const tab = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    const x = tab.offsetLeft; const w = tab.offsetWidth;
    if (elastic) {
      const right = list.scrollWidth - x - w;
      const forward = lastX !== null && x > lastX;
      bar.style.setProperty('--_lead', forward ? '420ms' : '200ms');
      bar.style.setProperty('--_trail', forward ? '200ms' : '420ms');
      bar.style.setProperty('--_l', `${x}px`);
      bar.style.setProperty('--_r', `${right}px`);
    } else {
      bar.style.setProperty('--_x', `${x}px`);
      bar.style.setProperty('--_w', `${w}px`);
    }
    lastX = x;
  };
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // Expanding and morph tabs change size as they open: follow them to the end.
    requestAnimationFrame(place);
    setTimeout(place, 340);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(tabs[(next + tabs.length) % tabs.length], true);
    });
  });
  select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  place();
  requestAnimationFrame(() => requestAnimationFrame(() => bar.removeAttribute('data-instant')));
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(list);
});
