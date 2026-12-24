import {
  LINKS, wa, ECOSYSTEMS, PERSONAS, QUIZ, LADDER, CHAPTER_BENEFITS, PEDAGOGY,
  LIVE_TRACKS, CITIES, RHYTHM, FORMATS,
} from './data.js';
import { initBooth, getMic } from './booth.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const linkFor = (key) => ({
  community: LINKS.whatsappCommunity,
  team: LINKS.whatsappTeam,
  linkedin: LINKS.linkedin,
  instagram: LINKS.instagram,
  pitch: LINKS.pitchDeckForm,
  nutrients: LINKS.mindNutrientsForm,
  official: LINKS.officialSite,
  slot: wa('Hi InteractUp! I would like to book a slot in a weekly fluency batch.'),
  partner: wa('Hi InteractUp! We would like to discuss a live project partnership.'),
}[key]);

function toast(msg) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}

// ---------- static links ----------
$$('[data-link]').forEach((a) => { a.href = linkFor(a.dataset.link); });
$('#foot-phone').textContent = `WhatsApp ${LINKS.phoneDisplay}`;

// ---------- orb + hero mic ----------
let orbApi = null;
const orb = { setLevel: (v) => orbApi?.setLevel(v) };
const loadOrb = () => import('./orb.js').then((m) => { orbApi = m.createOrb($('#orb')); });
('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(loadOrb);
let heroMic = false;
$('#orb-mic').addEventListener('click', async () => {
  const btn = $('#orb-mic');
  if (heroMic) { heroMic = false; btn.classList.remove('on'); btn.lastChild.textContent = ' Tap and speak: the stage listens'; orb.setLevel(0); return; }
  try {
    const mic = await getMic();
    if (mic.ctx.state === 'suspended') await mic.ctx.resume();
    heroMic = true; btn.classList.add('on'); btn.lastChild.textContent = ' Listening… say something (tap to stop)';
    const loop = () => { if (!heroMic) return; orb.setLevel(mic.level() * 1.4); requestAnimationFrame(loop); };
    loop();
  } catch { toast('Microphone blocked: allow it to make the stage react'); }
});

// ---------- persona ----------
const setPersona = (key) => {
  const p = PERSONAS[key];
  $$('.persona button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.persona === key)));
  $('#hero-eyebrow').textContent = p.eyebrow;
  const title = $('#hero-title');
  title.innerHTML = `<span>${p.title[0]}</span><span class="grad">${p.title[1]}</span>`;
  title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap');
  $('#hero-sub').textContent = p.sub;
  const set = (el, c) => {
    el.textContent = c.text;
    const ext = !c.href.startsWith('#');
    el.href = ext ? linkFor(c.href) : c.href;
    if (ext) { el.target = '_blank'; el.rel = 'noopener'; } else { el.removeAttribute('target'); }
  };
  set($('#hero-primary'), p.primary);
  set($('#hero-secondary'), p.secondary);
  applyFilter(key);
  try { localStorage.setItem('iu-persona', key); } catch {}
};
$$('.persona button').forEach((b) => b.addEventListener('click', () => setPersona(b.dataset.persona)));

// ---------- counters ----------
const countUp = (el) => {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e).toLocaleString('en-IN');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
$$('[data-count]').forEach((el) => setTimeout(() => countUp(el), 400));

// ---------- marquee ----------
const mq = FORMATS.map((f) => `<span>${f}</span>`).join('');
$('#marquee').innerHTML = mq + mq;

// ---------- ecosystems ----------
const grid = $('#eco-grid');
grid.innerHTML = ECOSYSTEMS.map((e) => `
  <button class="eco reveal" data-id="${e.id}" data-who="${e.who.join(' ')}" aria-haspopup="dialog">
    <div class="eco-top"><span class="eco-icon" aria-hidden="true">${e.icon}</span><span class="eco-tag">${e.tag}</span></div>
    <h3>${e.name}</h3>
    <p>${e.line}</p>
    <span class="eco-more">Open →</span>
  </button>`).join('');

function applyFilter(f) {
  $$('.filters button').forEach((b) => b.classList.toggle('on', b.dataset.filter === f));
  $$('.eco', grid).forEach((c) => c.classList.toggle('hide', f !== 'all' && !c.dataset.who.split(' ').includes(f)));
}
$$('.filters button').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

// tilt + glow on cards
grid.addEventListener('pointermove', (e) => {
  const c = e.target.closest('.eco'); if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty('--x', `${x * 100}%`); c.style.setProperty('--y', `${y * 100}%`);
  c.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
});
grid.addEventListener('pointerout', (e) => { const c = e.target.closest('.eco'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });

const ctaFor = (e) => ({
  community: ['Join on WhatsApp', LINKS.whatsappCommunity],
  slot: ['Book a fluency slot', linkFor('slot')],
  nutrients: ['Apply for an invite', LINKS.mindNutrientsForm],
  partner: ['Partner on a live project', linkFor('partner')],
  pitch: ['Submit your pitch deck', LINKS.pitchDeckForm],
}[e.cta]);

const drawer = $('#drawer');
let lastFocus = null;
const openDrawer = (id) => {
  const e = ECOSYSTEMS.find((x) => x.id === id); if (!e) return;
  const [cta, href] = ctaFor(e);
  const whoLabel = e.who.map((w) => PERSONAS[w].label + 's').join(', ');
  $('#drawer-body').innerHTML = `
    <div class="d-icon" aria-hidden="true">${e.icon}</div>
    <p class="eyebrow">${e.tag}</p>
    <h3 id="d-title">${e.name}</h3>
    <p>${e.detail}</p>
    <dl class="d-meta"><div><dt>Best for</dt><dd>${whoLabel}</dd></div><div><dt>Format</dt><dd>${e.format}</dd></div><div><dt>Cost</dt><dd>Free for members</dd></div><div><dt>Join via</dt><dd>${e.cta === 'pitch' || e.cta === 'nutrients' ? 'Application form' : 'WhatsApp'}</dd></div></dl>
    <a class="btn btn-primary btn-lg" href="${href}" target="_blank" rel="noopener">${cta}</a>`;
  lastFocus = document.activeElement;
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.drawer-x', drawer).focus();
};
const closeDrawer = () => { drawer.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
grid.addEventListener('click', (e) => { const c = e.target.closest('.eco'); if (c) openDrawer(c.dataset.id); });
drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });

// ---------- quiz ----------
const quizEl = $('#quiz');
let qi = 0, tally = {};
const renderQuiz = () => {
  $$('#quiz-dots span').forEach((d, i) => d.classList.toggle('on', i <= qi));
  if (qi < QUIZ.length) {
    const q = QUIZ[qi];
    quizEl.innerHTML = `<p class="quiz-q">${q.q}</p><div class="quiz-opts">${q.a.map((a, i) => `<button data-i="${i}" style="animation-delay:${i * 60}ms">${a.t}</button>`).join('')}</div>`;
    return;
  }
  const max = Math.max(...Object.values(tally));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 3);
  quizEl.innerHTML = `<p class="quiz-q">Your circles</p><div class="quiz-res">${top.map(([id, s]) => {
    const e = ECOSYSTEMS.find((x) => x.id === id);
    return `<button class="res-card" data-id="${id}"><span class="eco-icon">${e.icon}</span><div><b>${e.name}</b><span>${e.line}</span></div><span class="res-match">${Math.round((s / max) * 100)}%</span></button>`;
  }).join('')}<button class="btn btn-ghost btn-sm" id="quiz-again" style="justify-self:start">↺ Retake</button></div>`;
};
quizEl.addEventListener('click', (e) => {
  const opt = e.target.closest('.quiz-opts button');
  if (opt) {
    const s = QUIZ[qi].a[+opt.dataset.i].s;
    for (const k in s) tally[k] = (tally[k] || 0) + s[k];
    qi++; renderQuiz(); return;
  }
  const res = e.target.closest('.res-card'); if (res) return openDrawer(res.dataset.id);
  if (e.target.closest('#quiz-again')) { qi = 0; tally = {}; renderQuiz(); }
});
renderQuiz();

// ---------- ladder ----------
$('#ladder').innerHTML = LADDER.map((l, i) => `<li class="reveal" style="--i:${i};transition-delay:${i * 90}ms"><span class="lvl">LEVEL ${l.lvl}</span><h3>${l.name}</h3><p>${l.what}</p><span class="unlock">Unlocks: ${l.unlock}</span></li>`).join('');

// ---------- colleges ----------
$('#benefits').innerHTML = CHAPTER_BENEFITS.map((b, i) => `<div class="card benefit reveal" style="transition-delay:${(i % 3) * 80}ms"><div class="b-icon" aria-hidden="true">${b.icon}</div><h4>${b.t}</h4><p>${b.d}</p></div>`).join('');
$('#cycle').innerHTML = PEDAGOGY.map((p) => `<li><b>${p.t}</b>${p.d}</li>`).join('');

const RATE = 3000;
const est = () => {
  const s = +$('#e-students').value, d = +$('#e-days').value;
  $('#e-students-v').textContent = s; $('#e-days-v').textContent = d;
  for (const id of ['#e-students', '#e-days']) {
    const el = $(id); el.style.setProperty('--p', `${((el.value - el.min) / (el.max - el.min)) * 100}%`);
  }
  $('#e-total').textContent = inr(s * d * RATE);
  $('#e-per').textContent = `${inr(d * RATE)} per student for the full programme`;
  $('#e-cta').href = wa(`Hi InteractUp! We'd like a proposal for the University Immersion Program in New Delhi: ${s} students, ${d} days (indicative ${inr(s * d * RATE)}).`);
};
$('#e-students').addEventListener('input', est); $('#e-days').addEventListener('input', est); est();

// ---------- partners ----------
const picked = { tracks: new Set(['research']), cities: new Set(['Delhi NCR']) };
$('#p-tracks').innerHTML = LIVE_TRACKS.map((t) => `<button data-t="${t.id}" aria-pressed="false">${t.t}</button>`).join('');
$('#p-cities').innerHTML = CITIES.map((c) => `<button data-c="${c}" aria-pressed="false">${c}</button>`).join('');
$('#track-list').innerHTML = LIVE_TRACKS.map((t, i) => `<button class="track" data-t="${t.id}" aria-pressed="false"><span class="track-n">0${i + 1}</span><div><b>${t.t}</b><span>${t.d}</span></div></button>`).join('');
const brief = () => {
  $$('#p-tracks button').forEach((b) => { const on = picked.tracks.has(b.dataset.t); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#p-cities button').forEach((b) => { const on = picked.cities.has(b.dataset.c); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#track-list .track').forEach((t) => { const on = picked.tracks.has(t.dataset.t); t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); });
  const org = $('#p-org').value.trim() || 'Our organisation';
  const tr = LIVE_TRACKS.filter((t) => picked.tracks.has(t.id)).map((t) => t.t.toLowerCase());
  const cs = [...picked.cities];
  const text = tr.length && cs.length
    ? `${org} would like to partner with InteractUp on ${tr.join(', ')} in ${cs.join(', ')}. Please share scope, timelines and next steps.`
    : 'Pick at least one service and one city to build your brief.';
  $('#p-brief').textContent = text;
  const btn = $('#p-send');
  btn.href = tr.length && cs.length ? wa(`Hi InteractUp! ${text}`) : '#';
  btn.toggleAttribute('aria-disabled', !(tr.length && cs.length));
  btn.style.opacity = tr.length && cs.length ? 1 : 0.5;
};
$('#p-tracks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const s = picked.tracks; s.has(b.dataset.t) ? s.delete(b.dataset.t) : s.add(b.dataset.t); brief(); });
$('#p-cities').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const s = picked.cities; s.has(b.dataset.c) ? s.delete(b.dataset.c) : s.add(b.dataset.c); brief(); });
$('#track-list').addEventListener('click', (e) => { const b = e.target.closest('.track'); if (!b) return; const s = picked.tracks; s.has(b.dataset.t) ? s.delete(b.dataset.t) : s.add(b.dataset.t); brief(); });
$('#p-org').addEventListener('input', brief);
$('#p-send').addEventListener('click', (e) => { if ($('#p-send').hasAttribute('aria-disabled')) e.preventDefault(); });
brief();

// ---------- rhythm ----------
$('#rhythm-grid').innerHTML = RHYTHM.map((r) => `<div><h4>${r.when}</h4><ul>${r.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('');

// ---------- verify ----------
$('#cert').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase(); });
$('#verify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('#cert').value.trim(), out = $('#verify-out');
  if (/^IU-CERT-20\d{2}-\d{4}$/.test(id)) {
    out.className = 'tiny ok';
    out.innerHTML = `Valid format. <a class="link" href="${wa(`Hi InteractUp! Please verify certificate ID ${id}.`)}" target="_blank" rel="noopener">Confirm ${id} with InteractUp →</a>`;
  } else {
    out.className = 'tiny bad';
    out.textContent = 'That does not look like an InteractUp certificate ID. Expected format: IU-CERT-YYYY-NNNN.';
  }
});

// ---------- volunteer ----------
$('#volunteer').addEventListener('click', () => window.open(wa('Hi InteractUp! I would like to apply for volunteering with the NGO.'), '_blank', 'noopener'));

// ---------- booth ----------
initBooth({ onLevel: (v) => orb.setLevel(v), toast });

// ---------- reveal on scroll ----------
const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach((el) => io.observe(el));

// ---------- nav: progress, active link, spotlight ----------
const prog = $('#progress');
const sections = $$('.nav-links a').map((a) => [a, $(a.getAttribute('href'))]);
addEventListener('scroll', () => {
  const h = document.documentElement;
  prog.style.width = `${(h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100}%`;
  let cur = null;
  for (const [a, s] of sections) if (s && s.getBoundingClientRect().top < 200) cur = a;
  sections.forEach(([a]) => a.classList.toggle('active', a === cur));
}, { passive: true });
addEventListener('pointermove', (e) => {
  document.body.style.setProperty('--mx', `${e.clientX}px`);
  document.body.style.setProperty('--my', `${e.clientY}px`);
}, { passive: true });

// ---------- mobile menu ----------
const burger = $('#burger'), menu = $('#mobile-menu');
burger.addEventListener('click', () => { const open = menu.hidden; menu.hidden = !open; burger.setAttribute('aria-expanded', open); });
menu.addEventListener('click', (e) => { if (e.target.closest('a')) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); } });

// ---------- command palette ----------
const ITEMS = [
  { t: 'Try the 30-second speaker booth', k: 'Tool', go: '#booth' },
  { t: 'Find your circle quiz', k: 'Tool', go: '#circle' },
  { t: 'Estimate an immersion cohort', k: 'Tool', go: '#estimator' },
  { t: 'Build a partnership brief', k: 'Tool', go: '#partners' },
  { t: 'Verify a certificate', k: 'Tool', go: '#verify' },
  { t: 'All 13 ecosystems', k: 'Section', go: '#ecosystems' },
  { t: 'Growth ladder', k: 'Section', go: '#journey' },
  { t: 'For colleges', k: 'Section', go: '#colleges' },
  { t: 'For founders', k: 'Section', go: '#founders' },
  { t: 'The InteractUp rhythm', k: 'Section', go: '#rhythm' },
  ...ECOSYSTEMS.map((e) => ({ t: `${e.icon}  ${e.name}`, k: 'Program', open: e.id })),
  { t: 'Join the WhatsApp community', k: 'Link', href: LINKS.whatsappCommunity },
  { t: 'Submit a pitch deck', k: 'Link', href: LINKS.pitchDeckForm },
  { t: 'InteractUp on LinkedIn', k: 'Link', href: LINKS.linkedin },
  { t: 'InteractUp on Instagram', k: 'Link', href: LINKS.instagram },
];
const pal = $('#palette'), pin = $('#palette-input'), plist = $('#palette-list');
let psel = 0, pres = ITEMS;
const prender = () => {
  const q = pin.value.toLowerCase().trim();
  pres = ITEMS.filter((i) => !q || i.t.toLowerCase().includes(q) || i.k.toLowerCase().includes(q));
  psel = Math.min(psel, Math.max(0, pres.length - 1));
  plist.innerHTML = pres.map((i, n) => `<li role="option" data-n="${n}" aria-selected="${n === psel}">${i.t}<span>${i.k}</span></li>`).join('') || '<li class="muted">No matches</li>';
  plist.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
};
const popen = () => { pal.hidden = false; pin.value = ''; psel = 0; prender(); pin.focus(); };
const pclose = () => { pal.hidden = true; };
const pgo = (i) => {
  if (!i) return; pclose();
  if (i.href) window.open(i.href, '_blank', 'noopener');
  else if (i.open) openDrawer(i.open);
  else $(i.go)?.scrollIntoView({ behavior: 'smooth' });
};
$('#open-palette').addEventListener('click', popen);
pin.addEventListener('input', () => { psel = 0; prender(); });
pin.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { psel = Math.min(pres.length - 1, psel + 1); prender(); e.preventDefault(); }
  if (e.key === 'ArrowUp') { psel = Math.max(0, psel - 1); prender(); e.preventDefault(); }
  if (e.key === 'Enter') pgo(pres[psel]);
});
plist.addEventListener('click', (e) => { const li = e.target.closest('li[data-n]'); if (li) pgo(pres[+li.dataset.n]); });
pal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) pclose(); });
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? popen() : pclose(); }
  if (e.key === 'Escape') { if (!pal.hidden) pclose(); if (!drawer.hidden) closeDrawer(); }
  if (e.key === '/' && document.activeElement === document.body) { e.preventDefault(); popen(); }
});

// ---------- restore persona ----------
let saved = 'student';
try { saved = localStorage.getItem('iu-persona') || 'student'; } catch {}
const hashPersona = new URLSearchParams(location.search).get('for');
setPersona(PERSONAS[hashPersona] ? hashPersona : PERSONAS[saved] ? saved : 'student');
if (saved === 'student' && !hashPersona) applyFilter('all');
