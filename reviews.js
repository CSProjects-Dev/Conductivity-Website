/* Add approved reviews to this list. Delete the samples before going live. */
const REVIEWS = [
  { institution: 'Sample School A', type: 'School', name: 'Sample Parent', role: 'Parent', rating: 5, date: '2026-12-20', review: 'Example text: teachers reply quickly and my child enjoys going to class.' },
  { institution: 'Sample School B', type: 'School', name: 'Sample Parent', role: 'Parent', rating: 3, date: '2026-11-02', review: 'Example text: good teaching, but the classrooms feel crowded.' },
  { institution: 'Sample College A', type: 'College', name: 'Sample Student', role: 'Student', rating: 4, date: '2026-12-05', review: 'Example text: labs are useful and the faculty is supportive.' },
  { institution: 'Sample College B', type: 'College', name: 'Sample Student', role: 'Former student', rating: 2, date: '2026-09-18', review: 'Example text: the timetable changed often and the office was slow.' },
  { institution: 'Sample University A', type: 'University', name: 'Sample Student', role: 'Student', rating: 5, date: '2026-12-12', review: 'Example text: strong internship support and an active campus.' },
  { institution: 'Sample University B', type: 'University', name: 'Sample Parent', role: 'Parent', rating: 4, date: '2026-10-25', review: 'Example text: fair fees and clear admission guidance.' }
];

(() => {
  const PAGE = 9;      // how many reviews show before "Show more reviews"
  const STAY = 6000;   // how long each featured review stays (ms)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = id => document.getElementById(id);
  const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stars = n => `<span aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const initials = s => safe(s.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase());
  const day = d => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const many = n => `${n} review${n === 1 ? '' : 's'}`;
  const who = r => `<span class="who-pic" aria-hidden="true">${initials(r.name)}</span><span><b>${safe(r.name)}</b>${safe(r.role)}, ${day(r.date)}</span>`;

  /* ----- Summary: the ring, the number and the bars fill when they come into view ----- */
  const avg = REVIEWS.length ? REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length : 0;
  const box = el('sumBox');
  el('total').textContent = many(REVIEWS.length);
  el('bars').innerHTML = [5, 4, 3, 2, 1].map((n, k) => {
    const count = REVIEWS.filter(r => r.rating === n).length;
    return `<button type="button" data-n="${n}" aria-pressed="false" aria-label="Show ${n} star reviews (${count})" style="--w:${REVIEWS.length ? count / REVIEWS.length : 0};--d:${k * 90}ms"><span>${n} ★</span><i></i><b>${count}</b></button>`;
  }).join('');
  box.style.setProperty('--avg', avg / 5);
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    box.classList.add('fill');
    const start = performance.now();
    const tick = now => {
      const p = calm ? 1 : Math.min(1, (now - start) / 1400);
      el('avg').textContent = (avg * (1 - (1 - p) ** 3)).toFixed(1);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: .3 });
  seen.observe(box);

  /* ----- Featured reviews: the newest ones with 4 or 5 stars slide by themselves ----- */
  const best = REVIEWS.filter(r => r.rating >= 4).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const spot = el('spot');
  if (best.length) {
    el('quotes').innerHTML = best.map((r, k) => `<figure class="${k ? '' : 'on'}"><span class="st" role="img" aria-label="${r.rating} out of 5">${stars(r.rating)}</span><blockquote>${safe(r.review)}</blockquote><figcaption>${who(r)}<em>${safe(r.institution)}</em></figcaption></figure>`).join('');
    const figs = [...el('quotes').children], bar = spot.querySelector('.rw-time i');
    let at = 0, paused = calm;
    const go = d => {
      spot.style.setProperty('--dir', d);
      const next = (at + d + figs.length) % figs.length;
      figs.forEach((f, k) => { f.classList.toggle('was', k === at && next !== at); f.classList.toggle('on', k === next); });
      at = next;
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; // the time line starts again
    };
    const sync = () => {
      spot.classList.toggle('hold', paused);
      el('spotPlay').innerHTML = `<i class="fa-solid fa-${paused ? 'play' : 'pause'}" aria-hidden="true"></i>`;
      el('spotPlay').setAttribute('aria-label', paused ? 'Play featured reviews' : 'Pause featured reviews');
    };
    spot.style.setProperty('--stay', STAY + 'ms');
    bar.addEventListener('animationend', () => go(1));
    spot.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
    el('spotPlay').onclick = () => { paused = !paused; sync(); };
    if (best.length < 2) spot.querySelector('.rw-ctrl').hidden = true;
    sync();
  } else spot.hidden = true;

  /* ----- List: filters, search, sorting ----- */
  const chips = [...document.querySelectorAll('.rw-chips button')], bars = [...el('bars').children];
  let type = 'all', only = 0, shown = PAGE;
  chips.forEach(b => b.querySelector('span').textContent = REVIEWS.filter(r => b.dataset.t === 'all' || r.type === b.dataset.t).length);

  // Cards rise one after another when they come into view
  const rise = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, k) => {
    rise.unobserve(e.target);
    e.target.style.setProperty('--d', k * 90 + 'ms');
    e.target.classList.add('in');
  }), { threshold: .12 });

  function draw() {
    const q = el('q').value.trim().toLowerCase(), sort = el('sort').value;
    const rows = REVIEWS.filter(r => (type === 'all' || r.type === type) && (!only || r.rating === only) && r.institution.toLowerCase().includes(q))
      .sort((a, b) => sort === 'new' ? b.date.localeCompare(a.date) : sort === 'high' ? b.rating - a.rating : a.rating - b.rating);
    chips.forEach(b => { b.classList.toggle('on', b.dataset.t === type); b.setAttribute('aria-pressed', b.dataset.t === type); });
    bars.forEach(b => { b.classList.toggle('on', +b.dataset.n === only); b.setAttribute('aria-pressed', +b.dataset.n === only); });
    el('found').innerHTML = `Showing <b>${Math.min(shown, rows.length)}</b> of ${many(rows.length)}${only ? ` with ${only} star${only > 1 ? 's' : ''} <button type="button">Clear stars</button>` : ''}`;
    if (only) el('found').querySelector('button').onclick = () => { only = 0; again(); };
    el('list').innerHTML = rows.slice(0, shown).map(r => `<article>
      <div class="top"><em>${safe(r.type)}</em><span class="st" role="img" aria-label="${r.rating} out of 5">${stars(r.rating)}</span></div>
      <h3>${safe(r.institution)}</h3><p>${safe(r.review)}</p>
      <div class="by">${who(r)}</div></article>`).join('');
    [...el('list').children].forEach(c => rise.observe(c));
    el('none').hidden = rows.length > 0;
    el('more').hidden = rows.length <= shown;
  }
  const again = () => { shown = PAGE; draw(); };
  chips.forEach(b => b.onclick = () => { type = b.dataset.t; again(); });
  bars.forEach(b => b.onclick = () => {
    only = only === +b.dataset.n ? 0 : +b.dataset.n;
    again();
    document.querySelector('.rw-all').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });
  el('q').oninput = el('sort').onchange = again;
  el('more').onclick = () => { shown += PAGE; draw(); };
  el('reset').onclick = () => { el('q').value = ''; type = 'all'; only = 0; again(); };
  draw();

  /* ----- Form: progress line, word next to the stars, letter count ----- */
  const form = el('rform');
  const need = [...new Set([...form.querySelectorAll('[required]')].map(e => e.name))];
  const progress = () => {
    const done = need.filter(n => [...form.querySelectorAll(`[name="${n}"]`)].some(e => /radio|checkbox/.test(e.type) ? e.checked : e.value.trim() && e.validity.valid)).length;
    const p = Math.round(done / need.length * 100);
    el('doneBar').style.width = p + '%';
    el('doneText').textContent = p + '% complete';
    el('letters').textContent = `${form.review.value.length} / 600`;
    const r = form.querySelector('[name=rating]:checked');
    if (r) { el('rateWord').textContent = r.dataset.word; el('rateWord').className = 'set'; }
  };
  form.addEventListener('input', progress);
  form.addEventListener('change', progress);

  // Sends the review to your team by email for checking
  form.onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    delete d.agree;
    const body = Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:info@example.com?subject=${encodeURIComponent('Review: ' + d.institution)}&body=${encodeURIComponent(body)}`;
    el('msg').textContent = 'Your email app should open. Press Send there to submit your review.';
  };
})();