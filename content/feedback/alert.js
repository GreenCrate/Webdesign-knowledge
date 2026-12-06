// GreenCrate alert: [data-gc-dismiss] buttons remove their alert.
(() => {
  if (window.__gcAlert) return;
  window.__gcAlert = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gc-dismiss]');
    const alert = btn?.closest('.gc-alert');
    if (!alert) return;
    const ok = alert.dispatchEvent(new CustomEvent('gc-alert:dismiss', { bubbles: true, cancelable: true }));
    if (ok) alert.remove();
  });
})();
