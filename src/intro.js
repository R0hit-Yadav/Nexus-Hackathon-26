// Intro: the mark draws itself, the wordmark reveals, then the curtain rises while
// the lockup flies (FLIP) into the exact position of the logo in the nav.
const LOCK_AT = 2350;   // ms: mark finished, wordmark slides in
const EXIT_AT = 3500;   // ms: curtain rises
const FLY_MS = 1050;

export function runIntro(onDone) {
  const intro = document.getElementById('intro');
  const finish = () => {
    document.body.classList.remove('is-intro');
    document.body.classList.add('ready');
    intro?.remove();
    onDone();
  };
  if (!intro || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

  const lockup = document.getElementById('intro-lockup');
  const mark = document.getElementById('intro-mark');
  const timers = [];
  let exiting = false;

  const centre = () => {
    const total = lockup.getBoundingClientRect().width;
    const mw = mark.getBoundingClientRect().width;
    mark.style.setProperty('--shift', `${(total - mw) / 2}px`);
  };
  centre();
  document.fonts?.ready.then(() => { if (!intro.classList.contains('lock')) centre(); });

  const exit = (fast = false) => {
    if (exiting) return;
    exiting = true;
    timers.forEach(clearTimeout);
    if (fast) intro.classList.add('done', 'lock');
    // measure after the lock transition settles (or instantly when skipping)
    requestAnimationFrame(() => {
      const target = document.querySelector('.nav .brand-mark').getBoundingClientRect();
      const m = mark.getBoundingClientRect();
      const L = lockup.getBoundingClientRect();
      const s = target.height / m.height;
      const tx = target.left - L.left - s * (m.left - L.left);
      const ty = target.top - L.top - s * (m.top - L.top);
      const dur = fast ? 700 : FLY_MS;
      lockup.style.transition = `transform ${dur}ms cubic-bezier(.76, 0, .24, 1)`;
      lockup.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      intro.querySelector('.intro-curtain').style.transitionDuration = `${dur}ms`;
      intro.classList.add('exit');
      setTimeout(() => document.body.classList.add('ready'), dur * 0.35);
      setTimeout(finish, dur + 30);
    });
  };

  timers.push(setTimeout(() => intro.classList.add('lock'), LOCK_AT));
  timers.push(setTimeout(() => exit(false), EXIT_AT));
  document.getElementById('intro-skip').addEventListener('click', () => exit(true));
  intro.addEventListener('click', (e) => { if (e.target.id !== 'intro-skip') exit(true); });
  addEventListener('keydown', function k(e) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { removeEventListener('keydown', k); exit(true); }
  });
  addEventListener('wheel', () => exit(true), { once: true, passive: true });
}
