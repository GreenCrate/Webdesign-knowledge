// Alert: [data-ui-dismiss] buttons remove their alert.
(() => {
  if (window.__uiAlert) return;
  window.__uiAlert = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ui-dismiss]');
    const alert = btn?.closest('.ui-alert');
    if (!alert) return;
    const ok = alert.dispatchEvent(new CustomEvent('ui-alert:dismiss', { bubbles: true, cancelable: true }));
    if (!ok) return;
    // Fade and fold the alert away, then remove it (straight away with reduced motion).
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return alert.remove();
    alert.style.height = `${alert.offsetHeight}px`;
    alert.setAttribute('data-leaving', '');
    requestAnimationFrame(() => { alert.style.height = '0px'; });
    const gone = () => alert.remove();
    alert.addEventListener('transitionend', (ev) => { if (ev.propertyName === 'height') gone(); });
    setTimeout(gone, 600);
  });
})();
