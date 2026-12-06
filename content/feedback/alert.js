// Alert: [data-ui-dismiss] buttons remove their alert.
(() => {
  if (window.__uiAlert) return;
  window.__uiAlert = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ui-dismiss]');
    const alert = btn?.closest('.ui-alert');
    if (!alert) return;
    const ok = alert.dispatchEvent(new CustomEvent('ui-alert:dismiss', { bubbles: true, cancelable: true }));
    if (ok) alert.remove();
  });
})();
