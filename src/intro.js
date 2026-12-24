// Intro, matched beat for beat to the reference logo film:
//   0.0s  a ribbon of particle smoke (orange -> coral -> violet) curls across the screen
//   1.2s  sparks implode into the centre and burst into a flash
//   1.95s neon light trails whip out and draw the two speech bubbles; the smoke wraps the logo
//   3.05s the logo materialises inside a glowing edge while the smoke disperses
//   3.9s  a golden lens flare at the arrow tip collapses into the star, gold dust rises
//   4.5s  the wordmark wipes in; 4.9s a soft aura breathes around the mark; 5.5s a sheen passes
//   6.3s  the curtain rises while mark and wordmark fly (FLIP) into their places in the nav
// SVG/CSS (index.html, style.css) carries the logo beats; this file runs the canvas effects
// on the same clock, which starts when the .play class goes on.
import { logoParts } from './logo-geo.js';

const EXIT_AT = 6300;
const FLY_MS = 1050;
const LRING = 'M216.8 189.8A120 120 0 1 0 308.8 267.0C316 262 300 196 264 150';
const RRING = 'M279.3 212.6A108 108 0 1 1 272.8 399.6';

export function runIntro(onDone) {
  const intro = document.getElementById('intro');
  let stopFx = () => {};
  const finish = () => {
    stopFx();
    document.body.classList.remove('is-intro');
    document.body.classList.add('ready');
    intro?.remove();
    onDone();
  };
  if (!intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

  const mark = document.getElementById('intro-mark');
  const flyMark = document.getElementById('intro-fly-mark');
  const flyWord = document.getElementById('intro-fly-word');
  buildTrails(mark);
  const timers = [];
  let exiting = false;

  requestAnimationFrame((now) => {
    intro.classList.add('play');
    stopFx = effects(document.getElementById('intro-fx'), mark, now);
    timers.push(setTimeout(() => exit(false), EXIT_AT));
  });

  // land el on target: mark scales by height, wordmark by width (same face, other size)
  const flip = (el, target, byWidth, dur) => {
    const r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
    const s = byWidth ? t.width / r.width : t.height / r.height;
    const tx = t.left - r.left;
    const ty = t.top + t.height / 2 - (r.top + (r.height * s) / 2);
    el.style.transition = `transform ${dur}ms cubic-bezier(.76, 0, .24, 1)`;
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  };

  const exit = (fast = false) => {
    if (exiting) return;
    exiting = true;
    timers.forEach(clearTimeout);
    if (fast) intro.classList.add('done');
    requestAnimationFrame(() => {
      const dur = fast ? 700 : FLY_MS;
      flip(flyMark, document.querySelector('.nav .brand-mark'), false, dur);
      flip(flyWord, document.querySelector('.nav .brand-word'), true, dur);
      intro.querySelector('.intro-curtain').style.transitionDuration = `${dur}ms`;
      intro.classList.add('exit');
      setTimeout(() => document.body.classList.add('ready'), dur * 0.35);
      setTimeout(finish, dur + 30);
    });
  };

  document.getElementById('intro-skip').addEventListener('click', () => exit(true));
  intro.addEventListener('click', (e) => { if (e.target.id !== 'intro-skip') exit(true); });
  addEventListener('keydown', function k(e) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { removeEventListener('keydown', k); exit(true); }
  });
  addEventListener('wheel', () => exit(true), { once: true, passive: true });
}

// ---------- SVG: neon trails and the glowing edge ----------
function arc(cx, cy, r, a1, a2) {
  const pt = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = pt(a1), [x2, y2] = pt(a2);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function buildTrails(mark) {
  const trails = [['w1', arc(262, 300, 78, 150, 330)], ['w2', arc(262, 300, 150, -40, 120)], ['lr', LRING], ['rr', RRING]];
  const paths = trails.map(([k, d]) => `<path class="n-${k}" d="${d}" pathLength="1"/>`).join('');
  mark.querySelector('#im-neon').innerHTML = `<g class="n-glow" filter="url(#iu-glow)">${paths}</g><g class="n-core">${paths}</g>`;
  const outline = logoParts().filter((p) => p.id !== 'star')
    .map((p) => `M${p.pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`).join('');
  mark.querySelector('#im-edge').innerHTML = `<path class="e-glow" filter="url(#iu-glow)" d="${outline}"/><path class="e-core" d="${outline}"/>`;
}

// ---------- canvas: smoke ribbon, sparks, flash, flare, dust, aura, bokeh ----------
const RAMP = [[0, [255, 160, 51]], [0.42, [255, 94, 80]], [0.62, [233, 59, 119]], [1, [139, 92, 246]]];
const BUCKETS = 14;
const SPARK = ['#FFB15C', '#FF7A59', '#FF5C8A', '#FFD08A'];
const ramp = (u) => {
  for (let i = 1; i < RAMP.length; i++) {
    if (u <= RAMP[i][0]) {
      const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i], k = (u - a) / (b - a);
      return ca.map((c, j) => Math.round(c + (cb[j] - c) * k));
    }
  }
  return RAMP.at(-1)[1];
};
const COLS = Array.from({ length: BUCKETS }, (_, i) => `rgb(${ramp(i / (BUCKETS - 1)).join(',')})`);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const nz = (x, y, t) => Math.sin(x * 1.7 + t) * Math.cos(y * 1.3 - t * 0.7) + 0.5 * Math.sin((x + y) * 2.3 + t * 1.3);

function effects(canvas, mark, t0) {
  const ctx = canvas.getContext('2d');
  const dark = document.documentElement.dataset.theme !== 'light';
  const glow = dark ? 'lighter' : 'source-over';
  const rnd = Math.random;
  const small = innerWidth < 700;
  let W, H, cx, cy, L, sx, sy, sd;
  // bloom: the smoke is also drawn into a quarter-size canvas and scaled back up (soft glow)
  const bloom = document.createElement('canvas');
  const bctx = bloom.getContext('2d');

  const measure = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = mark.getBoundingClientRect();
    L = m.height;
    cx = m.left + m.width / 2;
    cy = m.top + m.height * 0.62;                    // centre of the two bubbles
    sx = m.left + ((264 - 56) / 412) * m.width;       // star / arrow tip
    sy = m.top + ((40 - 4) / 476) * m.height;
    sd = Math.min(H * 0.085, 80);                     // ribbon half-thickness
    bloom.width = Math.ceil(W / 4); bloom.height = Math.ceil(H / 4);
  };
  measure();
  addEventListener('resize', measure);

  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  // particles ride on a few braided strands, so the ribbon reads as filaments of smoke
  const STRANDS = [-1, -0.55, -0.15, 0.25, 0.65, 1];
  const parts = Array.from({ length: small ? 2800 : 7000 }, (_, i) => {
    const st = i % STRANDS.length;
    return {
      bx: rnd() * 1.2, st, off: STRANDS[st] + gauss() * 0.15, a: rnd() * Math.PI * 2, r: rnd(), dir: rnd() < 0.5 ? -1 : 1,
      sz: rnd() < 0.18 ? 2.4 : 1.4 + rnd() * 0.7, al: 0.7 + rnd() * 0.3, sp: 0.6 + rnd() * 0.6, uf: -1,
    };
  });
  const sparks = Array.from({ length: small ? 90 : 150 }, () => {
    const ts = 1.15 + rnd() * 0.4;
    return { a: rnd() * Math.PI * 2, r0: 0.9 + rnd() * 1.4, ts, dur: 1.95 - ts - rnd() * 0.12, spin: (rnd() - 0.5) * 1.4, c: SPARK[(rnd() * 4) | 0] };
  });
  const bokeh = Array.from({ length: small ? 70 : 130 }, () => ({ x: rnd(), y: rnd(), r: 0.5 + rnd() ** 2 * 2.6, al: 0.12 + rnd() * 0.45, ph: rnd() * 6.3, vy: 2 + rnd() * 7 }));
  const dust = Array.from({ length: 80 }, () => ({ t0: 4.15 + rnd() * 1.5, life: 1.1 + rnd() * 1.1, vx: (rnd() - 0.5) * 30, vy: 25 + rnd() * 55, x0: (rnd() - 0.5) * 16, r: 0.7 + rnd() * 1.3, ph: rnd() * 6.3 }));
  const VORT = [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92];
  const bandY = (x, t) => cy + H * 0.065 * Math.sin((x / W) * 7.5 + t * 0.7) + H * 0.028 * Math.sin((x / W) * 17 - t * 1.1);
  const bx = Array.from({ length: BUCKETS }, () => []);

  let raf = 0, last = t0, slow = 0, trimmed = false;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    // slow device: halve the smoke once rather than stutter through the intro
    if (!trimmed && t > 0.3) { slow = now - last > 30 ? slow + 1 : 0; if (slow > 8) { parts.length = parts.length >> 1; trimmed = true; } }
    last = now;
    ctx.clearRect(0, 0, W, H);

    // bokeh starfield
    ctx.globalCompositeOperation = 'source-over';
    const star = dark ? '255,226,190' : '110,79,240';
    const bIn = smooth(0, 0.6, t);
    for (const b of bokeh) {
      const y = (((b.y * H - b.vy * t) % H) + H) % H;
      const a = b.al * bIn * (0.65 + 0.35 * Math.sin(t * 1.6 + b.ph)) * (dark ? 1 : 0.5);
      ctx.fillStyle = `rgba(${star},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(b.x * W, y, b.r, 0, 6.283); ctx.fill();
    }

    ctx.globalCompositeOperation = glow;

    // smoke ribbon -> cloud around the logo -> dispersal
    if (t < 4.7) {
      const cloud = smooth(1.95, 3.05, t), disp = smooth(3.55, 4.6, t), fadeIn = smooth(0, 0.5, t);
      const sig2 = (sd * 1.3) ** 2;
      for (const list of bx) list.length = 0;
      for (const p of parts) {
        let x = (((p.bx + t * 0.018 * p.sp) % 1.2) - 0.1) * W;
        let y = bandY(x, t) + p.off * sd * 1.5 + sd * 0.38 * Math.sin((x / W) * 12 + p.st * 1.7 + t * 0.9) + nz(x * 0.008, p.st, t) * sd * 0.18;
        for (let v = 0; v < VORT.length; v++) {        // twist the ribbon into curls
          const vx = VORT[v] * W, sg = v % 2 ? 1 : -1, vy = bandY(vx, t) + sg * sd * 0.9;
          const dx = x - vx, dy = y - vy;
          const ang = sg * (3.6 + 0.9 * Math.sin(t * 0.9 + v)) * Math.exp(-(dx * dx + dy * dy) / sig2);
          if (ang > 0.01 || ang < -0.01) { const c = Math.cos(ang), s = Math.sin(ang); x = vx + dx * c - dy * s; y = vy + dx * s + dy * c; }
        }
        let u = clamp(x / W);
        if (cloud > 0) {
          if (p.uf < 0) p.uf = u;
          // the ribbon rolls up around the mark: position along the ribbon becomes the angle,
          // each strand a wavy sheet at its own radius
          const th = Math.PI * 0.85 + p.uf * Math.PI * 2 * 0.97 + (t - 1.95) * (0.5 + p.st * 0.06) * (p.st % 2 ? 1 : -1);
          const R = L * (0.47 + p.st * 0.06 + (p.off - STRANDS[p.st]) * 0.35) * (1 + 0.2 * nz(Math.cos(th) * 1.6 + p.st, Math.sin(th) * 1.6, t * 1.1)) * (1 + disp * 0.8);
          const k = cloud * cloud * (3 - 2 * cloud);
          x += (cx + Math.cos(th) * R * 1.1 - x) * k;
          y += (cy + Math.sin(th) * R * 0.9 - y) * k;
          u += (p.uf - u) * cloud;
        }
        const a = p.al * fadeIn * (1 - disp) * (1 - 0.55 * cloud);
        if (a > 0.01) bx[Math.min(BUCKETS - 1, (u * BUCKETS) | 0)].push(x, y, p.sz, a);
      }
      if (dark) { bctx.clearRect(0, 0, bloom.width, bloom.height); bctx.globalCompositeOperation = 'lighter'; }
      for (let i = 0; i < BUCKETS; i++) {
        const list = bx[i];
        ctx.fillStyle = COLS[i]; bctx.fillStyle = COLS[i];
        for (let j = 0; j < list.length; j += 4) {
          ctx.globalAlpha = list[j + 3]; ctx.fillRect(list[j], list[j + 1], list[j + 2], list[j + 2]);
          if (dark) { bctx.globalAlpha = list[j + 3] * 0.5; bctx.fillRect(list[j] / 4, list[j + 1] / 4, 1, 1); }
        }
      }
      if (dark) { ctx.globalAlpha = 1; ctx.drawImage(bloom, 0, 0, W, H); ctx.drawImage(bloom, 0, 0, W, H); }
      ctx.globalAlpha = 1;
    }

    // sparks imploding into the centre
    if (t > 1.1 && t < 2.1) {
      ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (const s of sparks) {
        const k = (t - s.ts) / s.dur;
        if (k < 0 || k > 1) continue;
        const r = s.r0 * L * (1 - k * k * k), ang = s.a + s.spin * (1 - k) * (1 - k);
        const tl = (0.05 + 0.22 * (1 - k)) * s.r0 * L * 0.6;
        const c = Math.cos(ang), sn = Math.sin(ang);
        ctx.globalAlpha = Math.min(1, k * 6) * 0.9;
        ctx.strokeStyle = s.c;
        ctx.beginPath(); ctx.moveTo(cx + c * r, cy + sn * r); ctx.lineTo(cx + c * (r + tl), cy + sn * (r + tl)); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // flash where the sparks meet
    if (t > 1.9 && t < 2.7) {
      const e = clamp((t - 1.9) / 0.8), R = L * (0.08 + 1.0 * e), A = (1 - e) ** 2;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, `rgba(${dark ? '255,255,255' : '255,176,96'},${A})`);
      g.addColorStop(0.25, `rgba(255,190,120,${A * 0.8})`);
      g.addColorStop(0.6, `rgba(255,92,138,${A * 0.3})`);
      g.addColorStop(1, 'rgba(255,92,138,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }

    // golden lens flare at the arrow tip, collapsing into the star
    if (t > 3.85 && t < 4.85) {
      const env = t < 4.1 ? smooth(3.85, 4.1, t) : 1 - smooth(4.1, 4.85, t);
      const gR = L * 0.3 * (0.6 + 0.4 * env);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, gR);
      g.addColorStop(0, `rgba(255,250,235,${env})`); g.addColorStop(0.2, `rgba(255,200,110,${env * 0.85})`); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.fillRect(sx - gR, sy - gR, gR * 2, gR * 2);
      ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.035);               // anamorphic streak
      const sR = L * 1.3 * env;
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, sR);
      sg.addColorStop(0, `rgba(255,215,140,${env})`); sg.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = sg; ctx.fillRect(-sR, -sR, sR * 2, sR * 2); ctx.restore();
      ctx.strokeStyle = `rgba(255,225,160,${env * 0.9})`; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {                                         // star rays
        const a = (i * Math.PI) / 4, len = (i % 2 ? 0.16 : 0.34) * L * env;
        ctx.beginPath(); ctx.moveTo(sx - Math.cos(a) * len, sy - Math.sin(a) * len); ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); ctx.stroke();
      }
    }

    // gold dust rising from the star
    for (const d of dust) {
      const age = t - d.t0;
      if (age < 0 || age > d.life) continue;
      const k = age / d.life;
      ctx.globalAlpha = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(t * 12 + d.ph));
      ctx.fillStyle = '#FFC46B';
      ctx.beginPath(); ctx.arc(sx + d.x0 + d.vx * age, sy - d.vy * age * (L / 240), d.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // soft aura breathing around the mark
    if (t > 4.9) {
      const a = smooth(4.9, 5.8, t);
      const tones = ['255,92,138', '139,92,246', '255,120,90', '190,90,230', '255,92,138'];
      for (let i = 0; i < 5; i++) {
        const R = L * (0.6 + i * 0.04);
        ctx.strokeStyle = `rgba(${tones[i]},${(0.13 * a).toFixed(3)})`;
        ctx.lineWidth = 5 + i * 3;
        ctx.shadowColor = `rgba(${tones[i]},${(0.7 * a).toFixed(3)})`; ctx.shadowBlur = 34;
        ctx.beginPath();
        for (let j = 0; j <= 96; j++) {
          const th = (j / 96) * Math.PI * 2;
          const r = R * (1 + 0.075 * nz(Math.cos(th) * 1.3 + i, Math.sin(th) * 1.3, t * 0.6 + i));
          const x = cx + Math.cos(th) * r * 1.12, y = cy - L * 0.06 + Math.sin(th) * r * 0.98;
          j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalCompositeOperation = 'source-over';
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', measure); };
}
