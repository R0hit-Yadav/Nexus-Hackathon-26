// Intro, in four beats:
//   0.0s  brand-coloured particles swirl in towards the mark
//   0.7s  the mark traces itself in the spotlight gradient, the spark pops, the wordmark rises
//   2.7s  the gradient trace dissolves into the real logo colours (theme aware)
//   3.7s  the curtain rises while mark and wordmark each fly (FLIP) into their places in the nav
const SETTLE_AT = 2700;
const EXIT_AT = 3700;
const FLY_MS = 1050;
const COLORS = ['#FFA033', '#FF4E50', '#E93B77', '#7B3FE4'];

export function runIntro(onDone) {
  const intro = document.getElementById('intro');
  let stopParticles = () => {};
  const finish = () => {
    stopParticles();
    document.body.classList.remove('is-intro');
    document.body.classList.add('ready');
    intro?.remove();
    onDone();
  };
  if (!intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

  const mark = document.getElementById('intro-mark');
  const flyMark = document.getElementById('intro-fly-mark');
  const flyWord = document.getElementById('intro-fly-word');
  stopParticles = particles(document.getElementById('intro-particles'), mark);
  const timers = [];
  let exiting = false;

  // move el so that it lands on target; mark scales by height, wordmark by width
  // (same typeface at a different size), both aligned on their vertical centres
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
    if (fast) intro.classList.add('done', 'settle');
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

  timers.push(setTimeout(() => intro.classList.add('settle'), SETTLE_AT));
  timers.push(setTimeout(() => exit(false), EXIT_AT));
  document.getElementById('intro-skip').addEventListener('click', () => exit(true));
  intro.addEventListener('click', (e) => { if (e.target.id !== 'intro-skip') exit(true); });
  addEventListener('keydown', function k(e) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { removeEventListener('keydown', k); exit(true); }
  });
  addEventListener('wheel', () => exit(true), { once: true, passive: true });
}

// Particles that spiral in from a wide orbit and settle into a soft halo around the mark.
function particles(canvas, mark) {
  const ctx = canvas.getContext('2d');
  let parts = [], cx = 0, cy = 0, raf = 0, t0 = 0;

  const setup = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = mark.getBoundingClientRect();
    cx = m.left + m.width / 2;
    cy = m.top + m.height / 2;
    const k = m.height / 240;
    parts = Array.from({ length: 160 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: (150 + Math.random() * 170) * k * 1.2,
      target: (20 + Math.random() * 80) * k * 1.15,
      speed: 0.012 + Math.random() * 0.025,
      size: 1.1 + Math.random() * 2.1,
      color: COLORS[i % COLORS.length],
      phase: Math.random() * Math.PI * 2,
    }));
  };

  const draw = (now) => {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const ease = 1 - Math.pow(1 - Math.min(t / 1.5, 1), 3);
    const fade = t > 1.7 ? Math.max(0.18, 1 - (t - 1.7) * 0.55) : 1;
    for (const p of parts) {
      p.angle += p.speed * (1.6 - ease * 1.1);
      const r = p.radius + (p.target - p.radius) * ease + Math.sin(t * 2.5 + p.phase) * 4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(p.angle) * r, cy + Math.sin(p.angle) * r, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, fade * (0.45 + 0.55 * Math.sin(t * 3 + p.phase)));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };

  setup();
  addEventListener('resize', setup);
  raf = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', setup); };
}
