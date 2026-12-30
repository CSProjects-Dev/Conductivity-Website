(() => {
  const el = id => document.getElementById(id);

  // Header size, logo position and progress bar colour
  const style = document.createElement('style');
  style.textContent = `
    :root { --head: 74px; }
    header#nav, header#nav.scrolled { height: var(--head); padding: 0 4% 0 6%; }
    header#nav .logo img { height: 44px; max-width: 220px; }
    #menu a.btn { padding: 10px 22px; }
    #progress { background: #e31b23 !important; height: 4px; }
    @media (max-width: 600px) {
      :root { --head: 64px; }
      header#nav, header#nav.scrolled { padding: 0 5% 0 7%; }
      header#nav .logo img { height: 34px; max-width: 180px; }
    }
  `;
  document.head.appendChild(style);

  // Blogs and Team dropdown under About Us (added on every page that loads this file)
  const about = document.querySelector('#menu a[href="about.html"]');
  if (about) {
    const dd = document.createElement('div');
    dd.className = 'dd';
    about.before(dd);
    dd.innerHTML = '<button type="button" aria-label="Show About Us menu" aria-expanded="false"><span class="dd-arrow"></span></button><div class="dd-list"><a href="blog.html"><span>Blogs</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a><a href="team.html"><span>Team</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a></div>';
    dd.prepend(about);
    const btn = dd.querySelector('button');
    const set = open => { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
    btn.onclick = () => set(!dd.classList.contains('open'));
    addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    const here = [...dd.querySelectorAll('.dd-list a')].find(a => location.pathname.endsWith(a.getAttribute('href')));
    if (here) { about.classList.add('active'); here.classList.add('active'); }
  }

  // Large faded brand name with moving waves at the bottom of the footer
  const foot = document.querySelector('footer.site');
  if (foot) {
    const wave = '<svg class="ft-wave" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="M0 60Q150 0 300 60T600 60T900 60T1200 60T1500 60T1800 60T2100 60T2400 60V120H0Z"/></svg>';
    foot.insertAdjacentHTML('beforeend', `<div class="ft-mark" aria-hidden="true"><svg class="ft-word" viewBox="0 0 1200 235" preserveAspectRatio="xMidYMax meet"><text x="0" y="175" font-size="220" textLength="1200" lengthAdjust="spacingAndGlyphs">Conductivity</text></svg>${wave}${wave}</div>`);
  }

  const cardSelector = [
    '.card', '.uni-card', '.guide-card', '.filter-panel', '.case', '.flip',
    '.main-tab', '.dir-intro .hero-stat', '.highlight', '.hm-cards > a',
    '.hx-stack > a', '.intro2 > article', '.rl-card', '.logo-card',
    '.regions figure',
    '.stage', '.panel', '.glass', '.stair', '.profile', '.partner',
    '.grid-panel', '.ab-card', '.tm-boss', '.tm-card', '.tm-end', '.bp-card',
    '.bp-tools > a', '.sum', '.write', '.list > article', '.cr-box', '.cr-slide',
    '.over > a', '.tools6 > li', '.assess > .card', '.tg-card', '.cx aside',
    '.cx form', '.contact #cform'
  ].join(',');
  const addCardLines = root => {
    if (root.nodeType === 1 && root.matches(cardSelector)) addCardLine(root);
    if (root.querySelectorAll) root.querySelectorAll(cardSelector).forEach(addCardLine);
  };
  const addCardLine = card => {
    if (card.closest('.work2') && card.matches('.card,.panel')) return;
    if ([...card.children].some(child => child.classList.contains('card-red-line'))) return;
    if (getComputedStyle(card).position === 'static') card.classList.add('card-line-host');
    const line = document.createElement('span');
    line.className = 'card-red-line';
    line.setAttribute('aria-hidden', 'true');
    card.append(line);
  };
  addCardLines(document);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType === 1) addCardLines(node);
  }))).observe(document.body, { childList: true, subtree: true });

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