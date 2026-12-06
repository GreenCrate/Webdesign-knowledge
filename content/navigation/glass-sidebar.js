// Glass sidebar: expand toggle and current-item tracking for [data-ui-glass-sidebar].
(() => {
  document.querySelectorAll('[data-ui-glass-sidebar]:not([data-ui-ready])').forEach((nav) => {
    nav.setAttribute('data-ui-ready', '');
    const toggle = nav.querySelector('.ui-glass-sidebar__toggle');
    const sync = () => {
      const open = nav.hasAttribute('data-expanded');
      toggle?.setAttribute('aria-expanded', String(open));
      toggle?.setAttribute('aria-label', open ? 'Collapse sidebar' : 'Expand sidebar');
    };
    toggle?.addEventListener('click', () => { nav.toggleAttribute('data-expanded'); sync(); });
    nav.querySelectorAll('.ui-glass-sidebar__link').forEach((link) => {
      link.addEventListener('click', () => {
        nav.querySelectorAll('[aria-current="page"]').forEach((a) => a.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'page');
      });
    });
    sync();
  });
})();
