(() => {
  const root = document.getElementById('hw-root');
  if (!root) return;
  const $ = (q, el = root) => el.querySelector(q), $$ = (q, el = root) => [...el.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // true the first time in a browser tab session
  const first = key => { try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, '1'); return true; } catch (e) { return false; } };

  /* Fade cards in and stretch the big numbers when they scroll into view */
  const io = new IntersectionObserver(list => list.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    io.unobserve(target);
    target.dataset.in = '1';
    const num = $(':scope > .big', target);
    if (num && !calm) num.animate([{ transform: 'scaleY(.3)', opacity: 0 }, { transform: 'scaleY(1.9)', opacity: 1 }],
      { duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }), { threshold: .2 });
  $$('.hwfx').forEach(el => io.observe(el));

  /* Recruitment cycle: edit the step texts here */
  const STEPS = [
    ['Organization’s Value Delivery Model', 'We learn how your organization creates value.'],
    ['Line Managers’ Expectations', 'We listen to the managers who will lead the new hire.'],
    ['Job Description & Specification', 'We write down duties, skills and requirements.'],
    ['Initiate Recruitment Process', 'The search for candidates begins.'],
    ['Shortlist Suitable Profiles', 'We select the profiles that fit best.'],
    ['Facilitate Interviews & Onboarding', 'We arrange interviews and help the new person settle in.']];
  const tabs = $$('.tabs6 button'), pane = $('.pane');
  let at = 0;
  const go = i => {
    at = i;
    tabs.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j); });
    $('small', pane).textContent = `Step ${i + 1} of 6`;
    $('h3', pane).textContent = STEPS[i][0];
    $('p', pane).textContent = STEPS[i][1];
    $('.meter i').style.width = (i + 1) / 6 * 100 + '%';
    pane.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], calm ? 0 : 450);
  };
  tabs.forEach((b, i) => b.addEventListener('click', () => go(i)));
  $('.panel .btn').addEventListener('click', () => go((at + 1) % 6));

  /* Circle slides out from the corner, once per session */
  const bubble = $('.bubble');
  if (!calm && first('hwCorner')) {
    bubble.style.transform = 'translate(-100%,-100%)';
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      bubble.style.transform = '';
      bubble.animate([{ transform: 'translate(-100%,-100%) scale(.5)' }, { transform: 'none' }],
        { duration: 1400, easing: 'cubic-bezier(.22,1,.36,1)' });
    }, { threshold: .6 });
    seen.observe(bubble.parentNode);
  }

  /* Talent Grid. To unlock: delete "locked" and the tg-lock block in the HTML */
  const section = $('#talent'), row = $('.tg-row'), locked = section.classList.contains('locked');
  if (locked) $('.tg-body').setAttribute('inert', '');

  /* Sample data: replace with real people. photo: 'images/name.jpg' shows a picture */
  const PEOPLE = [
    ['Sample Profile A', 'HR Specialist', 'HR', 'Recruitment, onboarding and employee relations.', 'Hiring, Onboarding, HR policy'],
    ['Sample Profile B', 'Software Engineer', 'Tech', 'Builds and maintains web applications.', 'JavaScript, React, APIs'],
    ['Sample Profile C', 'Team Lead', 'Leadership', 'Guides a delivery team and coaches its members.', 'Planning, Coaching, Delivery'],
    ['Sample Profile D', 'Data Analyst', 'Tech', 'Turns business data into clear reports.', 'Excel, SQL, Dashboards'],
    ['Sample Profile E', 'Talent Partner', 'HR', 'Sources candidates and supports hiring managers.', 'Sourcing, Screening, Interviews'],
    ['Sample Profile F', 'Operations Manager', 'Leadership', 'Runs daily operations and improves processes.', 'Operations, Budgets, Process']
  ].map(([name, role, field, about, skills]) => ({ name, role, field, about, skills: skills.split(', '), photo: '' }));

  const face = (p, big) => p.photo ? `<img class="tg-face${big ? ' big-face' : ''}" src="${p.photo}" alt="">`
    : `<span class="tg-face${big ? ' big-face' : ''}">${p.name.split(' ').slice(-2).map(w => w[0]).join('')}</span>`;
  const dlg = $('.tg-modal'), hold = {};
  const open = p => {
    dlg.innerHTML = `<div class="tg-detail"><button class="tg-x" aria-label="Close profile">×</button>
      <h3 class="tg-title">${p.name}</h3><div class="tg-who">${face(p, true)}<strong>${p.name}</strong></div>
      <div class="tg-line"></div><p>${p.about}</p>
      <dl><dt>Role</dt><dd>${p.role}</dd><dt>Field</dt><dd>${p.field}</dd><dt>Skills</dt><dd>${p.skills.map(k => `<span>${k}</span>`).join('')}</dd></dl>
      <a class="btn red" href="contact.html">Contact us about this profile</a></div>`;
    dlg.showModal();
  };
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.tg-x')) dlg.close(); });

  let pos = 0;
  const show = filter => {
    const list = PEOPLE.filter(p => filter === 'All talent' || p.field === filter);
    let set = list;
    while (set.length < 6) set = set.concat(list);
    row.innerHTML = set.concat(set).map((p, i) => `<article class="tg-card" style="--d:${(i % 6) * 90}ms">${face(p)}
      <h3>${p.name}</h3><p>${p.role}</p><em>✔ Verified</em>
      <button data-p="${PEOPLE.indexOf(p)}" ${i < list.length ? '' : 'tabindex="-1"'}>View profile <span>→</span></button></article>`).join('');
    row.scrollLeft = pos = 0;
  };
  $$('.tg-chips button').forEach(b => b.addEventListener('click', () => {
    $$('.tg-chips button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    show(b.textContent.trim());
  }));
  row.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && (e.detail === 0 || !hold.moved)) open(PEOPLE[b.dataset.p]);
  });
  row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold.hover = true; });
  row.addEventListener('pointerleave', () => { hold.hover = false; });
  row.addEventListener('touchstart', () => { hold.touch = true; }, { passive: true });
  row.addEventListener('touchend', () => setTimeout(() => { hold.touch = false; }, 1500));
  row.addEventListener('focusin', e => { hold.focus = e.target.matches(':focus-visible'); });
  row.addEventListener('focusout', () => { hold.focus = false; });
  row.addEventListener('pointerdown', e => { // mouse drag
    hold.moved = false;
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX, start = row.scrollLeft;
    hold.drag = true;
    const move = ev => {
      const dx = ev.clientX - x, half = row.scrollWidth / 2;
      if (Math.abs(dx) > 6) hold.moved = true;
      row.scrollLeft = ((start - dx) % half + half) % half;
    };
    const up = () => { hold.drag = false; removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  });
  show('All talent');
  let last = performance.now();
  requestAnimationFrame(function tick(now) { // endless auto-scroll
    const half = row.scrollWidth / 2, dt = Math.min(now - last, 50);
    last = now;
    if (Math.abs(row.scrollLeft - pos) > 2) pos = row.scrollLeft; // visitor swiped
    if (!calm && !locked && !hold.hover && !hold.touch && !hold.drag && !hold.focus && !dlg.open) pos += dt * .045;
    if (pos >= half) pos -= half;
    row.scrollLeft = pos;
    requestAnimationFrame(tick);
  });
})();
