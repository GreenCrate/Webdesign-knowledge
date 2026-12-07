// Shared behaviour for component demos (loaded by every demo.html / example-N.html). Not part of any component.
// Principles tab view: [data-ui-principles] shows one principle at a time, or all of them combined in one example.
(() => {
  document.querySelectorAll('[data-ui-principles]:not([data-ready])').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-ui-principle-show]')];
    const items = [...root.querySelectorAll('[data-ui-principle]')];
    const panel = root.querySelector('.ui-principles__panel');
    if (!tabs.length) return;
    const select = (tab, focus) => {
      const v = tab.dataset.uiPrincipleShow;
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      items.forEach((it) => { it.hidden = it.dataset.uiPrinciple !== v; });
      panel?.setAttribute('aria-labelledby', tab.id);
      if (focus) { tab.focus(); tab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    root.setAttribute('data-ready', '');
    select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });
})();

// Preview width: the component page posts which width was picked (Mobile, Tablet or Full), so device frames can match it.
addEventListener('message', (e) => {
  if (e.source !== parent || !e.data || typeof e.data.uiPreview !== 'string') return;
  const mode = e.data.uiPreview;
  mode ? document.documentElement.setAttribute('data-ui-preview', mode) : document.documentElement.removeAttribute('data-ui-preview');
});

// Demos pause their CSS animations while they are off screen (a card thumbnail further down the page, an example
// scrolled out of view): static/demo.css stops them on html[data-ui-offscreen]. Inside a frame the observer's
// root is the top page's viewport, so this follows what the visitor can actually see.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const html = document.documentElement;
  new IntersectionObserver(([e]) => html.toggleAttribute('data-ui-offscreen', !e.isIntersecting)).observe(html);
})();
