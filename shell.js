(() => {
  const el = id => document.getElementById(id);
  el('burger').onclick = () => el('burger').setAttribute('aria-expanded', el('menu').classList.toggle('open'));
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    el('nav').classList.toggle('scrolled', scrollY > 20);
    el('progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
    el('top').classList.toggle('on', scrollY > 600);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  el('top').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); };
  if (el('year')) el('year').textContent = new Date().getFullYear();

  // Counters run +0, +1, +2 ... up to the target
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const end = +e.target.dataset.n, start = performance.now();
    const tick = now => {
      const p = calm ? 1 : Math.min(1, (now - start) / 2000);
      e.target.textContent = '+' + Math.floor(end * p);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  document.querySelectorAll('[data-n]').forEach(n => io.observe(n));
})();
