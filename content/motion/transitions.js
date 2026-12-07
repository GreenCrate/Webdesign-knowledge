// Transitions: tap a card to open the detail screen, Back to return. Works for every [data-ui-trans] frame.
// Sets --x/--y to the tap point (zoom, circle reveal) and moves the shared element with a FLIP animation.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ms = (el) => parseFloat(getComputedStyle(el).transitionDuration) * 1000 || 0;
  document.querySelectorAll('[data-ui-trans]:not([data-ui-ready])').forEach((phone) => {
    phone.setAttribute('data-ui-ready', '');
    const explore = phone.querySelector('.ui-trans__screen--explore');
    const detail = phone.querySelector('.ui-trans__screen--detail');
    const hero = detail.querySelector('.ui-trans__hero');
    const back = detail.querySelector('.ui-trans__back');
    const shared = phone.dataset.uiTrans === 'shared';
    let from = null;
    const setHidden = (open) => { detail.inert = !open; explore.inert = open; detail.setAttribute('aria-hidden', String(!open)); explore.setAttribute('aria-hidden', String(open)); };
    setHidden(false);

    // FLIP: the hero starts where the card image is and grows into place (or the reverse).
    const flip = (media, reverse) => {
      const a = media.getBoundingClientRect();
      const b = hero.getBoundingClientRect();
      if (!b.width || !b.height) return null;
      const t = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
      const frames = [{ transform: t, borderRadius: '9px' }, { transform: 'none', borderRadius: '0' }];
      return hero.animate(reverse ? frames.reverse() : frames, { duration: ms(explore), easing: 'cubic-bezier(.2, .8, .2, 1)', fill: reverse ? 'forwards' : 'none' });
    };

    phone.querySelectorAll('.ui-trans__card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const r = phone.getBoundingClientRect();
        const c = card.getBoundingClientRect();
        const x = e.clientX || c.left + c.width / 2;
        const y = e.clientY || c.top + c.height / 2;
        phone.style.setProperty('--x', `${((x - r.left) / r.width) * 100}%`);
        phone.style.setProperty('--y', `${((y - r.top) / r.height) * 100}%`);
        const media = card.querySelector('.ui-trans__media');
        phone.style.setProperty('--hero', getComputedStyle(media).backgroundColor);
        from = card;
        phone.setAttribute('data-state', 'detail');
        setHidden(true);
        if (shared && !reduce.matches) flip(media);
        back.focus({ preventScroll: true });
      });
    });

    back.addEventListener('click', () => {
      const done = () => { from?.focus({ preventScroll: true }); };
      if (shared && !reduce.matches && from) {
        const anim = flip(from.querySelector('.ui-trans__media'), true);
        phone.setAttribute('data-leaving', '');
        phone.removeAttribute('data-state');
        setHidden(false);
        const end = () => { phone.removeAttribute('data-leaving'); anim?.cancel(); };
        anim ? anim.finished.then(end, end) : end();
        done();
        return;
      }
      phone.removeAttribute('data-state');
      setHidden(false);
      done();
    });
    phone.addEventListener('keydown', (e) => { if (e.key === 'Escape' && phone.hasAttribute('data-state')) back.click(); });
  });
})();
