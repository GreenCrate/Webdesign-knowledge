// Fold down menu: disclosure toggle for [data-ui-fold]; rows are inert while folded.
(() => {
  document.querySelectorAll('[data-ui-fold]:not([data-ui-ready])').forEach((root) => {
    root.setAttribute('data-ui-ready', '');
    const header = root.querySelector('.ui-fold__header');
    const list = root.querySelector('.ui-fold__list');
    root.style.setProperty('--_n', list.children.length);
    const apply = () => {
      const open = header.getAttribute('aria-expanded') === 'true';
      root.toggleAttribute('data-open', open);
      list.inert = !open;
    };
    header.addEventListener('click', () => {
      header.setAttribute('aria-expanded', String(header.getAttribute('aria-expanded') !== 'true'));
      apply();
    });
    apply();
  });
})();
