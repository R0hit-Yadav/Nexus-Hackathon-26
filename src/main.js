import {
  LINKS, wa, ECOSYSTEMS, PERSONAS, QUIZ, LADDER, CHAPTER_BENEFITS, PEDAGOGY,
  LIVE_TRACKS, CITIES, RHYTHM, FORMATS,
} from './data.js';
import { icon, hydrateIcons } from './icons.js';
import { initBooth, getMic } from './booth.js';
import { runIntro } from './intro.js';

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

hydrateIcons();
$$('[data-link]').forEach((a) => { a.href = linkFor(a.dataset.link); });
$('#foot-phone').textContent = `WhatsApp ${LINKS.phoneDisplay}`;

// ---------- theme (dark default, light optional) ----------
const root = document.documentElement;
const themeBtn = $('#theme-btn');
const syncThemeUI = () => {
  const light = root.dataset.theme === 'light';
  themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  $('meta[name="theme-color"]').content = light ? '#f7f5fc' : '#07060d';
};
function setTheme(next, from) {
  const apply = () => { root.dataset.theme = next; syncThemeUI(); try { localStorage.setItem('iu-theme', next); } catch {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) return apply();
  // circular reveal that grows out of the toggle
  const r = (from || themeBtn).getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('no-tx');
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
    { duration: 650, easing: 'cubic-bezier(.76, 0, .24, 1)', pseudoElement: '::view-transition-new(root)' },
  ));
  vt.finished.finally(() => root.classList.remove('no-tx'));
}
const toggleTheme = (from) => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', from);
themeBtn.addEventListener('click', () => toggleTheme(themeBtn));
syncThemeUI();

// cursor spotlight
addEventListener('pointermove', (e) => {
  root.style.setProperty('--mx', `${e.clientX}px`);
  root.style.setProperty('--my', `${e.clientY}px`);
}, { passive: true });

// ---------- 3D hero (loaded in parallel with the intro) ----------
let hero = null, heroReady = false;
const orb = { setLevel: (v) => hero?.setLevel(v) };
const heroLoad = import('./hero3d.js').then((m) => { hero = m.createHero3D($('#hero3d')); if (heroReady) hero.enter(); });

// hero entrance order
[$('.persona'), $('#hero-eyebrow'), $('#hero-title'), $('#hero-sub'), $('.hero-ctas'), $('.mic-btn'), $('.stats')]
  .forEach((el, i) => { el.dataset.in = ''; el.style.setProperty('--d', i); });

runIntro(() => {
  heroReady = true;
  hero?.enter();
  $$('[data-count]').forEach((el, i) => setTimeout(() => countUp(el), 300 + i * 120));
});

// ---------- hero mic ----------
let heroMic = false;
$('#orb-mic').addEventListener('click', async () => {
  const btn = $('#orb-mic'), label = $('.mic-txt b', btn);
  if (heroMic) { heroMic = false; btn.setAttribute('aria-pressed', 'false'); label.textContent = 'Speak to the logo'; orb.setLevel(0); return; }
  try {
    const mic = await getMic();
    if (mic.ctx.state === 'suspended') await mic.ctx.resume();
    await heroLoad;
    heroMic = true; btn.setAttribute('aria-pressed', 'true'); label.textContent = 'Listening… tap to stop';
    const loop = () => { if (!heroMic) return; orb.setLevel(mic.level() * 1.5); requestAnimationFrame(loop); };
    loop();
  } catch { toast('Microphone blocked. Allow it to make the logo react.'); }
});

// ---------- persona ----------
const setPersona = (key, filter = true) => {
  const p = PERSONAS[key];
  $$('.persona button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.persona === key)));
  $('#hero-eyebrow').textContent = p.eyebrow;
  const title = $('#hero-title');
  title.innerHTML = `<span>${p.title[0]}</span><em>${p.title[1]}</em>`;
  title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap');
  $('#hero-sub').textContent = p.sub;
  const set = (el, c) => {
    el.textContent = c.text;
    const ext = !c.href.startsWith('#');
    el.href = ext ? linkFor(c.href) : c.href;
    if (ext) { el.target = '_blank'; el.rel = 'noopener'; } else el.removeAttribute('target');
  };
  set($('#hero-primary'), p.primary);
  set($('#hero-secondary'), p.secondary);
  if (filter) applyFilter(key);
  try { localStorage.setItem('iu-persona', key); } catch {}
};
$$('.persona button').forEach((b) => b.addEventListener('click', () => setPersona(b.dataset.persona)));

// ---------- counters ----------
function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1500;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e).toLocaleString('en-IN');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- 3D drum of formats ----------
{
  const drum = $('#drum'), n = FORMATS.length, step = 360 / n;
  drum.innerHTML = FORMATS.map((f, i) => `<span class="drum-face" style="transform: rotateX(${-i * step}deg) translateZ(var(--z))">${f}</span>`).join('');
  const fit = () => {
    const h = drum.getBoundingClientRect().height;
    drum.style.setProperty('--z', `${h / 2 / Math.tan(Math.PI / n)}px`);
    drum.style.transformOrigin = `50% 50% -${0}px`;
  };
  fit(); addEventListener('resize', fit);
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    i++;
    drum.style.transform = `translateZ(calc(var(--z) * -1)) rotateX(${i * step}deg)`;
  }, 1900);
  drum.style.transform = 'translateZ(calc(var(--z) * -1)) rotateX(0deg)';
}

// ---------- programs index ----------
const list = $('#eco-list');
list.innerHTML = ECOSYSTEMS.map((e, i) => `
  <li data-who="${e.who.join(' ')}" class="reveal" style="transition-delay:${(i % 6) * 50}ms">
    <button class="prog-row" data-id="${e.id}" aria-haspopup="dialog">
      <span class="pr-n">${String(i + 1).padStart(2, '0')}</span>
      <span class="pr-ic">${icon(e.icon, 22)}</span>
      <span class="pr-main"><b>${e.name}</b><span>${e.line}</span></span>
      <span class="pr-tag">${e.tag}</span>
      <span class="pr-go">${icon('ArrowUpRight', 22)}</span>
    </button>
  </li>`).join('');
$$('.filters button').forEach((b) => {
  const f = b.dataset.filter;
  if (f !== 'all') $('span', b).textContent = ECOSYSTEMS.filter((e) => e.who.includes(f)).length;
});
function applyFilter(f) {
  $$('.filters button').forEach((b) => b.classList.toggle('on', b.dataset.filter === f));
  $$('li', list).forEach((li) => li.classList.toggle('hide', f !== 'all' && !li.dataset.who.split(' ').includes(f)));
}
$$('.filters button').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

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
    <div class="d-ic">${icon(e.icon, 32, 1.5)}</div>
    <p class="d-tag">${e.tag}</p>
    <h3 id="d-title">${e.name}</h3>
    <p class="d-body">${e.detail}</p>
    <dl class="d-meta"><div><dt>Best for</dt><dd>${whoLabel}</dd></div><div><dt>Format</dt><dd>${e.format}</dd></div><div><dt>Cost</dt><dd>Free for members</dd></div><div><dt>Join via</dt><dd>${e.cta === 'pitch' || e.cta === 'nutrients' ? 'Application form' : 'WhatsApp'}</dd></div></dl>
    <a class="btn btn-dark btn-lg" href="${href}" target="_blank" rel="noopener">${cta} ${icon('ArrowUpRight', 18)}</a>`;
  lastFocus = document.activeElement;
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.drawer-x', drawer).focus();
};
const closeDrawer = () => { drawer.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
list.addEventListener('click', (e) => { const c = e.target.closest('.prog-row'); if (c) openDrawer(c.dataset.id); });
drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });

// ---------- quiz ----------
const quizEl = $('#quiz');
let qi = 0, tally = {};
const renderQuiz = () => {
  $('#quiz-bar').style.width = `${(Math.min(qi, QUIZ.length) / QUIZ.length) * 100}%`;
  $('#quiz-step').textContent = qi < QUIZ.length ? `Question ${qi + 1} of ${QUIZ.length}` : 'Your matches';
  if (qi < QUIZ.length) {
    const q = QUIZ[qi];
    quizEl.innerHTML = `<p class="quiz-q">${q.q}</p><div class="quiz-opts">${q.a.map((a, i) => `<button data-i="${i}" style="animation-delay:${i * 60}ms">${a.t}${icon('ArrowRight', 18)}</button>`).join('')}</div>`;
    return;
  }
  const max = Math.max(...Object.values(tally));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 3);
  quizEl.innerHTML = `<p class="quiz-q">Start with these circles</p><div class="quiz-res">${top.map(([id, s]) => {
    const e = ECOSYSTEMS.find((x) => x.id === id);
    return `<button class="res-card" data-id="${id}"><span class="pr-ic">${icon(e.icon, 20)}</span><span><b>${e.name}</b><span class="l">${e.line}</span></span><span class="res-match">${Math.round((s / max) * 100)}%</span></button>`;
  }).join('')}</div><button class="quiz-again" id="quiz-again">${icon('RotateCcw', 15)} Retake the quiz</button>`;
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

// ---------- ladder (3D stairs) ----------
$('#ladder').innerHTML = LADDER.map((l, i) => `<li class="step" style="--i:${i}"><div class="step-front"><span class="lvl">${l.lvl}</span><h3>${l.name}</h3><p>${l.what}</p><span class="unlock">Unlocks: ${l.unlock}</span></div></li>`).join('');

// ---------- colleges ----------
$('#benefits').innerHTML = CHAPTER_BENEFITS.map((b) => `<div class="benefit"><div class="b-ic">${icon(b.icon, 28, 1.5)}</div><h4>${b.t}</h4><p>${b.d}</p></div>`).join('');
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
$('#track-list').innerHTML = LIVE_TRACKS.map((t) => `<button class="track" data-t="${t.id}" aria-pressed="false"><span class="t-ic">${icon(t.icon, 20)}</span><span><b>${t.t}</b><span class="d">${t.d}</span></span><span class="t-check">${icon('Check', 14, 2.5)}</span></button>`).join('');
$('#p-cities').innerHTML = CITIES.map((c) => `<button data-c="${c}" aria-pressed="false">${c}</button>`).join('');
const brief = () => {
  $$('#track-list .track').forEach((t) => { const on = picked.tracks.has(t.dataset.t); t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); });
  $$('#p-cities button').forEach((b) => { const on = picked.cities.has(b.dataset.c); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const org = $('#p-org').value.trim() || 'Our organisation';
  const tr = LIVE_TRACKS.filter((t) => picked.tracks.has(t.id)).map((t) => t.t.toLowerCase());
  const cs = [...picked.cities];
  const ok = tr.length && cs.length;
  const fmt = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
  const text = ok
    ? `${org} would like to partner with InteractUp on ${fmt(tr)} in ${fmt(cs)}. Please share scope, timelines and next steps.`
    : 'Choose at least one service and one city to write your brief.';
  $('#p-brief').textContent = text;
  const btn = $('#p-send');
  btn.href = ok ? wa(`Hi InteractUp! ${text}`) : '#';
  btn.toggleAttribute('aria-disabled', !ok);
  btn.style.opacity = ok ? 1 : 0.45;
};
const toggle = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));
$('#track-list').addEventListener('click', (e) => { const b = e.target.closest('.track'); if (b) { toggle(picked.tracks, b.dataset.t); brief(); } });
$('#p-cities').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { toggle(picked.cities, b.dataset.c); brief(); } });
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
    out.className = 'note ok';
    out.innerHTML = `Valid format. <a href="${wa(`Hi InteractUp! Please verify certificate ID ${id}.`)}" target="_blank" rel="noopener">Confirm ${id} with InteractUp</a>`;
  } else {
    out.className = 'note bad';
    out.textContent = 'That does not look like an InteractUp certificate ID. Expected format: IU-CERT-YYYY-NNNN.';
  }
});

$('#volunteer').addEventListener('click', () => window.open(wa('Hi InteractUp! I would like to apply for volunteering with the NGO.'), '_blank', 'noopener'));

// ---------- booth ----------
initBooth({ onLevel: (v) => orb.setLevel(v), toast });

// ---------- reveal on scroll ----------
const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal, .stairs').forEach((el) => io.observe(el));

// ---------- nav ----------
const nav = $('#nav');
const sections = $$('.nav-links a').map((a) => [a, $(a.getAttribute('href'))]);
const onScroll = () => {
  nav.classList.toggle('solid', scrollY > 30);
  let cur = null;
  for (const [a, s] of sections) if (s && s.getBoundingClientRect().top < 200) cur = a;
  sections.forEach(([a]) => a.classList.toggle('active', a === cur));
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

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
  { t: 'All 13 programs', k: 'Section', go: '#ecosystems' },
  { t: 'Growth ladder', k: 'Section', go: '#journey' },
  { t: 'For colleges', k: 'Section', go: '#colleges' },
  { t: 'For founders', k: 'Section', go: '#founders' },
  { t: 'The InteractUp rhythm', k: 'Section', go: '#rhythm' },
  { t: 'Switch dark / light mode', k: 'Theme', run: () => toggleTheme() },
  ...ECOSYSTEMS.map((e) => ({ t: e.name, k: 'Program', open: e.id })),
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
  plist.innerHTML = pres.map((i, n) => `<li role="option" data-n="${n}" aria-selected="${n === psel}">${i.t}<span>${i.k}</span></li>`).join('') || '<li>No matches</li>';
  plist.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
};
const popen = () => { pal.hidden = false; pin.value = ''; psel = 0; prender(); pin.focus(); };
const pclose = () => { pal.hidden = true; };
const pgo = (i) => {
  if (!i) return; pclose();
  if (i.href) window.open(i.href, '_blank', 'noopener');
  else if (i.run) i.run();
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
  if (document.body.classList.contains('is-intro')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? popen() : pclose(); }
  if (e.key === 'Escape') { if (!pal.hidden) pclose(); if (!drawer.hidden) closeDrawer(); }
  if (e.key === '/' && document.activeElement === document.body) { e.preventDefault(); popen(); }
});

// ---------- restore persona ----------
let saved = 'student';
try { saved = localStorage.getItem('iu-persona') || 'student'; } catch {}
const qp = new URLSearchParams(location.search).get('for');
const start = PERSONAS[qp] ? qp : PERSONAS[saved] ? saved : 'student';
setPersona(start, start !== 'student');
$('#hero-title').classList.remove('swap');
