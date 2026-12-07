// Loading screens previews only: fakes progress once when a screen scrolls into view; Replay runs it again.
(() => {
  const run = (el) => {
    cancelAnimationFrame(el._demo);
    const ms = Number(el.dataset.uiLoaderDemo) || 5000;
    const start = performance.now();
    const step = (t) => {
      const x = Math.min(1, (t - start) / ms);
      const v = 100 * (x < 1 ? x * x * (3 - 2 * x) : 1); // eases in and out
      el.setAttribute('aria-valuenow', String(Math.round(v)));
      if (x < 1) el._demo = requestAnimationFrame(step);
    };
    el._demo = requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: 0.5 });
  document.querySelectorAll('.ui-loader[data-ui-loader-demo]').forEach((el) => {
    io.observe(el);
    el.closest('.ui-demo-item')?.querySelector('.ui-loader-demo-replay')?.addEventListener('click', () => { el.setAttribute('aria-valuenow', '0'); run(el); });
  });
})();
