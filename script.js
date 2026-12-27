const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Header and mobile menu */

/* Seamless marquee */
if ($('track')) $('track').innerHTML = $('track').innerHTML.repeat(8);

/* Sliding headline word */
const words = ['opportunity.', 'growth.', 'prosperity.'];
let i = 0;
if (!calm && $('word')) setInterval(() => {
  const w = $('word');
  w.className = 'out';
  setTimeout(() => {
    w.textContent = words[++i % words.length];
    w.className = 'in';
    w.offsetWidth;
    w.className = '';
  }, 400);
}, 2800);

/* 3D tilt that follows the mouse */
function tilt(area, el, max) {
  if (calm) return;
  area.addEventListener('pointermove', e => {
    const r = area.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
  });
  area.addEventListener('pointerleave', () => el.style.transform = '');
}
document.querySelectorAll('.tilt').forEach(c => tilt(c, c, 14));

/* Reveal on scroll */
const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add('show')));
document.querySelectorAll('.reveal').forEach(e => io.observe(e));

if ($('net')) {
/* Connected-particle background */
const c = $('net'), g = c.getContext('2d');
let dots = [];
function size() {
  c.width = c.offsetWidth;
  c.height = c.offsetHeight;
  dots = Array.from({ length: Math.min(70, c.width / 20) }, () => ({
    x: Math.random() * c.width,
    y: Math.random() * c.height,
    vx: Math.random() - .5,
    vy: Math.random() - .5
  }));
}
function draw() {
  g.clearRect(0, 0, c.width, c.height);
  dots.forEach((a, n) => {
    a.x += a.vx * .5;
    a.y += a.vy * .5;
    if (a.x < 0 || a.x > c.width) a.vx *= -1;
    if (a.y < 0 || a.y > c.height) a.vy *= -1;
    g.fillStyle = '#e31b2377';
    g.fillRect(a.x, a.y, 3, 3);
    dots.slice(n + 1).forEach(b => {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        g.strokeStyle = `rgba(255,255,255,${(1 - d / 130) * .18})`;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    });
  });
  if (!calm) requestAnimationFrame(draw);
}
addEventListener('resize', () => { size(); if (calm) draw(); });
size(); draw();
}

/* Colour spotlight follows the pointer on challenge images */
document.querySelectorAll('.shot').forEach(s => s.addEventListener('pointermove', e => {
  const r = s.getBoundingClientRect();
  s.style.setProperty('--x', `${e.clientX - r.left}px`);
  s.style.setProperty('--y', `${e.clientY - r.top}px`);
}));

/* Red "current" fills the line as the visitor scrolls through the solutions */
function current() {
  const r = $('flow').getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height));
  $('flow').style.setProperty('--p', `${p * 100}%`);
}
if ($('flow')) {
  addEventListener('scroll', current, { passive: true });
  current();
}

if ($('slider')) {
/* Talent Grid: filter profiles and slide through them */
const slider = $('slider');
const chips = document.querySelectorAll('.chips button');
chips.forEach(btn => btn.onclick = () => {
  chips.forEach(b => b.classList.toggle('on', b === btn));
  slider.querySelectorAll('.profile').forEach(p =>
    p.hidden = btn.dataset.f !== 'all' && p.dataset.skill !== btn.dataset.f
  );
  slider.scrollLeft = 0;
});
document.querySelectorAll('.arrows button').forEach(b => b.onclick = () =>
  slider.scrollBy({ left: b.dataset.d * 238, behavior: calm ? 'auto' : 'smooth' })
);
}

if ($('cform')) {
/* Contact form: opens the visitor's email app */
$('cform').onsubmit = e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const body = Object.entries(d)
    .filter(([k]) => k !== 'subject')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  location.href = `mailto:info@example.com?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(body)}`;
  $('formNote').textContent = 'Your email app should open. Press Send there to deliver your message.';
};
}


/* Recent events carousel */
if ($('carousel')) {
  const box = $('carousel'), track = box.querySelector('.slides'), total = track.children.length;
  let at = 0, timer;
  const dots = [...track.children].map((_, n) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', `Show event ${n + 1}`);
    d.onclick = () => show(n);
    $('dots').append(d);
    return d;
  });
  function show(n) {
    at = (n + total) % total;
    track.style.translate = `${-at * 100}% 0`;
    dots.forEach((d, k) => d.classList.toggle('on', k === at));
  }
  const play = () => { if (!calm) timer = setInterval(() => show(at + 1), 4500); };
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(at + +b.dataset.go));
  box.onpointerenter = () => clearInterval(timer);
  box.onpointerleave = () => { clearInterval(timer); play(); };
  show(0);
  play();
}

/* Recruitment cycle stepper */
if ($('cycle')) {
  const tabs = [...document.querySelectorAll('.tabs6 button')], panes = document.querySelectorAll('.pane');
  let at = 0;
  const show = n => {
    at = (n + tabs.length) % tabs.length;
    tabs.forEach((t, k) => t.classList.toggle('on', k === at));
    panes.forEach((p, k) => p.hidden = k !== at);
    document.querySelector('.bar i').style.width = `${(at + 1) / tabs.length * 100}%`;
  };
  tabs.forEach((t, k) => t.onclick = () => show(k));
  $('next').onclick = () => show(at + 1);
  show(0);
}

/* Contact form progress and character count */
if ($('cform')) {
  const f = $('cform');
  const update = () => {
    const names = [...new Set([...f.querySelectorAll('[required]')].map(e => e.name))];
    const done = names.filter(n => [...f.querySelectorAll(`[name="${n}"]`)].some(e =>
      (e.type === 'radio' || e.type === 'checkbox') ? e.checked : e.value && e.validity.valid)).length;
    const p = Math.round(done / names.length * 100);
    $('meterBar').style.width = p + '%';
    $('meterText').textContent = p + '% complete';
    $('count').textContent = `${f.message.value.length} / 1000`;
  };
  f.addEventListener('input', update);
  f.addEventListener('change', update);
}
