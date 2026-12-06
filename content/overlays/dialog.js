// GreenCrate dialog: open/close hooks for native <dialog class="gc-dialog">.
//   data-gc-dialog-open="<id>"  opens the dialog with that id (modal)
//   data-gc-dialog-close        closes the dialog it is inside
// Escape and focus trapping come from showModal(); this adds backdrop click and focus return.
(() => {
  if (window.__gcDialog) return;
  window.__gcDialog = true;
  const openers = new WeakMap();

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-gc-dialog-open]');
    if (opener) {
      const dialog = document.getElementById(opener.getAttribute('data-gc-dialog-open'));
      if (dialog && !dialog.open) {
        openers.set(dialog, opener);
        dialog.showModal();
      }
      return;
    }
    const closer = e.target.closest('[data-gc-dialog-close]');
    if (closer) { closer.closest('dialog')?.close(); return; }
    // A click on the ::backdrop targets the dialog itself, outside its box.
    const dialog = e.target;
    if (dialog instanceof HTMLDialogElement && dialog.classList.contains('gc-dialog') && dialog.open) {
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dialog.close('backdrop');
    }
  });

  document.addEventListener('close', (e) => {
    const opener = openers.get(e.target);
    if (opener) { opener.focus(); openers.delete(e.target); }
  }, true);
})();
