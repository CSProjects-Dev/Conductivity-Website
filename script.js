const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Header and mobile menu */

/* Seamless marquee */
if ($('track')) $('track').innerHTML = $('track').innerHTML.repeat(8);

/* Written headline word: types each word letter by letter with a blinking
   cursor, holds it, erases it, then writes the next one */
const words = ['opportunity.', 'growth.', 'prosperity.'];
if (!calm && $('word')) {
  const TYPE = 110;    // time per letter while writing (ms)
  const ERASE = 55;    // time per letter while erasing (ms)
  const HOLD = 1800;   // how long the finished word stays (ms)
  const PAUSE = 350;   // empty pause before the next word (ms)
  const w = $('word');
  w.closest('h1').setAttribute('aria-label', 'Connecting talent. Creating opportunity, growth and prosperity.');

  const cursor = document.createElement('span');
  cursor.style.cssText = 'display:inline-block;width:.06em;height:.85em;margin-left:.06em;vertical-align:-.08em;background:currentColor';
  w.after(cursor);
  const blink = cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'steps(2, jump-none)', iterations: Infinity });

  let at = 0, len = 0, erasing = false;
  const write = () => {
    const word = words[at];
    len += erasing ? -1 : 1;
    w.textContent = word.slice(0, len) || '\u200b'; // invisible character keeps the box height
    let wait = erasing ? ERASE : TYPE;
    blink.play();
    if (!erasing && len === word.length) { erasing = true; wait = HOLD; }
    else if (erasing && len === 0) { erasing = false; at = (at + 1) % words.length; wait = PAUSE; }
    else { blink.currentTime = 0; blink.pause(); } // solid cursor while writing
    setTimeout(write, wait);
  };
  write();
}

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

/* Challenges: a card shrinks a little as the next one slides over it */
const cases = [...document.querySelectorAll('.challenge-grid .case')];
cases.forEach((c, n) => c.style.setProperty('--i', n));
function stack() {
  cases.forEach((c, n) => {
    const next = cases[n + 1];
    if (!next) return;
    const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
    const covered = Math.min(1, Math.max(0, 1 - gap / c.offsetHeight));
    c.style.setProperty('--shrink', calm ? 1 : 1 - covered * .05);
  });
}
if (cases.length) {
  addEventListener('scroll', stack, { passive: true });
  addEventListener('resize', stack);
  stack();
}

/* The Role of Conductivity: scrolling sends current from the centre to each
   group, one after another, and lights up the matching card */
if ($('roleFlow')) {
  const box = $('roleFlow');
  const cards = [...box.querySelectorAll('.rl-card')];
  const nodes = [...box.querySelectorAll('.rl-node')];
  const wires = [...box.querySelectorAll('.rl-wire')];
  const update = () => {
    let on = -1, sum = 0;
    cards.forEach((c, n) => {
      // 0 when the card enters the lower part of the screen, 1 when it is in reading position
      const t = Math.min(1, Math.max(0, (innerHeight * .92 - c.getBoundingClientRect().top) / (innerHeight * .34)));
      wires[n].style.setProperty('--t', t);
      wires[n].classList.toggle('lit', t === 1);
      nodes[n].classList.toggle('lit', t === 1);
      sum += t;
      if (t === 1) on = n;
    });
    cards.forEach((c, n) => c.classList.toggle('on', n === on));
    nodes.forEach((b, n) => {
      b.classList.toggle('on', n === on);
      n === on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
    box.style.setProperty('--p', sum / cards.length);
    if ($('roleNum').textContent !== String(on + 1)) {
      $('roleNum').textContent = on + 1;
      if (!calm) $('roleNum').animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  // Click a group in the diagram to jump to its card
  nodes.forEach((b, n) => b.onclick = () =>
    cards[n].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }));

  // Soft light follows the mouse inside a card
  cards.forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* Photo slider (About Us page): full background photos that wipe from one to
   the next. Move with the buttons, the arrows, a swipe or the arrow keys.
   The slides keep moving all the time; only the pause button stops them. */
const role = document.querySelector('.rv');
if (role) {
  const bgs = [...role.querySelectorAll('.rv-bg')], slides = [...role.querySelectorAll('.rv-slide')];
  const tabs = [...role.querySelectorAll('.rv-nav button')], play = role.querySelector('.rv-play');
  const wipe = role.querySelector('.rv-wipe'), stage = role.querySelector('.rv-stage');
  let at = 0, paused = calm, seen = false;
  const sync = () => {
    role.classList.toggle('hold', paused || !seen);
    play.innerHTML = `<i class="fa-solid fa-${paused ? 'play' : 'pause'}" aria-hidden="true"></i>`;
    play.setAttribute('aria-label', paused ? 'Play slides' : 'Pause slides');
  };
  const shut = { 1: 'polygon(120% 0,120% 0,120% 100%,100% 100%)', '-1': 'polygon(-20% 0,0% 0,-20% 100%,-20% 100%)' };
  const full = { 1: 'polygon(0% 0,120% 0,120% 100%,-20% 100%)', '-1': 'polygon(-20% 0,120% 0,100% 100%,-20% 100%)' };
  const go = (n, dir = 1) => {
    n = (n + tabs.length) % tabs.length;
    if (n === at) return;
    bgs.forEach((b, k) => { b.classList.toggle('was', k === at); b.classList.toggle('on', k === n); });
    slides.forEach((s, k) => { s.classList.toggle('was', k === at); s.classList.toggle('on', k === n); });
    tabs.forEach((t, k) => { t.classList.toggle('on', k === n); t.setAttribute('aria-pressed', k === n); });
    role.style.setProperty('--dir', dir);
    if (!calm) {
      const move = [{ clipPath: shut[dir] }, { clipPath: full[dir] }], easing = 'cubic-bezier(.7,0,.15,1)';
      wipe.animate(move, { duration: 900, easing, fill: 'backwards' }); // red edge runs just ahead of the photo
      bgs[n].animate(move, { duration: 900, delay: 55, easing, fill: 'backwards' });
    }
    at = n;
  };
  tabs.forEach((t, k) => {
    t.onclick = () => go(k, k < at ? -1 : 1);
    t.querySelector('.rv-time').addEventListener('animationend', () => go(at + 1));
  });
  role.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(at + +b.dataset.go, +b.dataset.go));
  play.onclick = () => { paused = !paused; sync(); };
  role.querySelector('.rv-nav').onkeydown = e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); go(at + d, d); tabs[at].focus(); }
  };
  // swipe on phones
  let sx = 0, sy = 0;
  role.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  role.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });
  // the photo shifts slightly with the mouse for depth
  if (!calm) role.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = role.getBoundingClientRect();
    stage.style.translate = `${(.5 - (e.clientX - r.left) / r.width) * 26}px ${(.5 - (e.clientY - r.top) / r.height) * 18}px`;
  });
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) role.classList.add('in');
    sync();
  }, { threshold: .3 }).observe(role);
  sync();
}

/* Regions Served: the map and the tiles light up one region after another.
   Click a region to go to it; the motion then carries on from there.
   Moving the mouse over a tile does nothing */
const rgMap = document.querySelector('.rg-map');
if (rgMap) {
  const EVERY = 3000; // how long each region stays lit (ms)
  const tiles = [...document.querySelectorAll('.regions figure')];
  const pins = [...rgMap.querySelectorAll('b:not(.hq)')], lines = [...rgMap.querySelectorAll('.rg-go path')];
  let at = -1, timer;
  const light = n => {
    at = n % tiles.length;
    [tiles, pins, lines].forEach(set => set.forEach((e, k) => e.classList.toggle('on', k === at)));
  };
  const run = () => { clearInterval(timer); if (!calm) timer = setInterval(() => light(at + 1), EVERY); };
  tiles.forEach((t, k) => {
    t.tabIndex = 0; // also works with the keyboard: Tab, then Enter
    t.setAttribute('role', 'button');
    t.onclick = () => { light(k); run(); };
    t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.onclick(); } };
  });
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return clearInterval(timer);
    if (at < 0) light(0);
    run();
  }, { threshold: .3 }).observe(rgMap);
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