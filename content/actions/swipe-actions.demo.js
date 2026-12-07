// Swipe actions previews only: a removed row slides back in after a moment, so the demo can be tried again.
document.addEventListener('ui-swipe', (e) => {
  if (e.detail.action !== 'removed') return;
  const row = e.target;
  setTimeout(() => {
    row.hidden = false; delete row.dataset.state; row.style.height = '';
    row.style.removeProperty('--ui-swipe-x'); row.style.removeProperty('--ui-swipe-p');
    const content = row.querySelector('.ui-swipe__content'); if (content) content.inert = false;
  }, 1800);
});
