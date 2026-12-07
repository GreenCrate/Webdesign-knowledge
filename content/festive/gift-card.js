// Gift card: [data-ui-gift] toggles aria-pressed on its button and writes the status text (data-on / data-off).
document.querySelectorAll('[data-ui-gift]:not([data-ui-ready])').forEach((gift) => {
  gift.setAttribute('data-ui-ready', '');
  const button = gift.querySelector('.ui-gift__toggle');
  const status = gift.querySelector('.ui-gift__status');
  const sync = () => { const on = button.getAttribute('aria-pressed') === 'true'; if (status) status.textContent = on ? status.dataset.on : status.dataset.off; };
  button.addEventListener('click', () => { button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true')); sync(); });
  sync();
});
