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
  const el = id => document.getElementById(id);
  const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stars = n => '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i>';
  let type = 'all';

  function draw() {
    const q = el('q').value.trim().toLowerCase(), sort = el('sort').value;
    const rows = REVIEWS.filter(r => (type === 'all' || r.type === type) && r.institution.toLowerCase().includes(q))
      .sort((a, b) => sort === 'new' ? b.date.localeCompare(a.date) : sort === 'high' ? b.rating - a.rating : a.rating - b.rating);
    const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;
    el('avg').textContent = avg.toFixed(1);
    el('avgStars').innerHTML = stars(Math.round(avg));
    el('total').textContent = `${rows.length} review${rows.length === 1 ? '' : 's'}`;
    el('bars').innerHTML = [5, 4, 3, 2, 1].map(n => {
      const count = rows.filter(r => r.rating === n).length;
      return `<div>${n} ★<span><i style="width:${rows.length ? count / rows.length * 100 : 0}%"></i></span>${count}</div>`;
    }).join('');
    el('list').innerHTML = rows.map((r, k) => `<article style="animation-delay:${k * 80}ms">
      <em>${safe(r.type)}</em><h3>${safe(r.institution)}</h3><span class="st" aria-label="${r.rating} out of 5">${stars(r.rating)}</span>
      <p>${safe(r.review)}</p><small class="by"><b>${safe(r.name)}</b> · ${safe(r.role)} · ${new Date(r.date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</small></article>`).join('')
      || '<p>No reviews found. Be the first to write one.</p>';
  }

  document.querySelectorAll('.tools button').forEach(b => b.onclick = () => {
    type = b.dataset.t;
    document.querySelectorAll('.tools button').forEach(x => x.classList.toggle('on', x === b));
    draw();
  });
  el('q').oninput = el('sort').onchange = draw;

  // Sends the review to your team by email for checking
  el('rform').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const body = Object.entries(d).map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:info@example.com?subject=${encodeURIComponent('Review: ' + d.institution)}&body=${encodeURIComponent(body)}`;
    el('msg').textContent = 'Your email app should open. Press Send there to submit your review.';
  };
  draw();
})();
