// Intro: the InteractUp logo film (public/intro.mp4, 1280x720, 10s) plays full screen.
// At 9.62s the live SVG logo and wordmark cross-fade with the film's own logo, placed on the same
// pixels, and at 9.92s they fly (FLIP) into their places in the nav while the curtain rises.
// If the film cannot play (autoplay blocked, slow network, error) the intro skips straight
// to the fly, so the site is never held hostage by the video.
const LOCK_AT = 9.62;   // s of film: live logo takes over from the film's logo
const EXIT_AT = 9.92;   // s of film: fly to the nav
const FLY_MS = 1050;

// Where the logo and wordmark sit in the film's last frame (video pixels, 1280x720).
const FILM = { w: 1280, h: 720, markCx: 643, markCy: 307, markScale: 0.83, wordCx: 641, wordCy: 551.5, wordW: 405 };
// Centre of the mark's artwork in its SVG viewBox (56 4 412 476).
const SVG = { x0: 56, y0: 4, h: 476, cx: 266, cy: 239 };

export function runIntro(onDone) {
  const intro = document.getElementById('intro');
  const video = document.getElementById('intro-video');
  let raf = 0;
  const timers = [];
  const finish = () => {
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    video?.pause();
    document.body.classList.remove('is-intro');
    document.body.classList.add('ready');
    intro?.remove();
    onDone();
  };
  if (!intro || !video || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();

  const flyMark = document.getElementById('intro-fly-mark');
  const flyWord = document.getElementById('intro-fly-word');
  const markEl = document.getElementById('intro-mark');
  const word = flyWord.querySelector('.intro-word');
  let exiting = false;

  // Size the film (cover on landscape; on portrait keep the logo inside the width and fade
  // the top and bottom edges into the black stage) and put the live logo on the film's logo.
  const place = () => {
    if (exiting) return;
    const vw = innerWidth, vh = innerHeight;
    const cover = Math.max(vw / FILM.w, vh / FILM.h);
    const s = vw < vh ? Math.min(cover, vw / 470) : cover;
    const w = FILM.w * s, h = FILM.h * s, ox = (vw - w) / 2, oy = (vh - h) / 2;
    Object.assign(video.style, { width: `${w}px`, height: `${h}px`, left: `${ox}px`, top: `${oy}px` });
    video.classList.toggle('edge', s < cover);

    const k = FILM.markScale * s;
    markEl.style.height = `${SVG.h * k}px`;
    flyMark.style.left = `${ox + FILM.markCx * s - (SVG.cx - SVG.x0) * k}px`;
    flyMark.style.top = `${oy + FILM.markCy * s - (SVG.cy - SVG.y0) * k}px`;

    word.style.fontSize = '100px';
    const fs = (100 * FILM.wordW * s) / word.getBoundingClientRect().width;
    word.style.fontSize = `${fs}px`;
    flyWord.style.left = `${ox + FILM.wordCx * s - (FILM.wordW * s) / 2}px`;
    flyWord.style.top = `${oy + FILM.wordCy * s - fs * 0.55}px`;
  };
  place();
  document.fonts?.ready.then(place);
  addEventListener('resize', place);

  // land el on target: mark scales by height, wordmark by width (same face, other size)
  const flip = (el, target, byWidth, dur) => {
    const r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
    const sc = byWidth ? t.width / r.width : t.height / r.height;
    const tx = t.left - r.left;
    const ty = t.top + t.height / 2 - (r.top + (r.height * sc) / 2);
    el.style.transition = `transform ${dur}ms cubic-bezier(.76, 0, .24, 1), opacity .3s ease`;
    el.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
  };

  const exit = (fast = false) => {
    if (exiting) return;
    exiting = true;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    removeEventListener('resize', place);
    intro.classList.add('lock');
    if (fast) video.pause();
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

  // follow the film frame by frame
  let started = false;
  const tick = () => {
    const ct = video.currentTime;
    if (ct > 0.05) started = true;
    if (ct >= LOCK_AT) intro.classList.add('lock');
    if (ct >= EXIT_AT || video.ended) return exit(false);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  // never let the film hold the site: blocked autoplay, errors, stalls and a hard cap
  video.play()?.catch(() => exit(true));
  video.addEventListener('error', () => exit(true));
  video.addEventListener('ended', () => exit(false));
  let stall = 0;
  video.addEventListener('waiting', () => { clearTimeout(stall); stall = setTimeout(() => exit(true), 2500); });
  video.addEventListener('playing', () => clearTimeout(stall));
  timers.push(setTimeout(() => { if (!started) exit(true); }, 4500));
  timers.push(setTimeout(() => exit(true), 15000));

  document.getElementById('intro-skip').addEventListener('click', () => exit(true));
  intro.addEventListener('click', (e) => { if (e.target.id !== 'intro-skip') exit(true); });
  addEventListener('keydown', function k(e) {
    if (['Escape', 'Enter', ' '].includes(e.key)) { removeEventListener('keydown', k); exit(true); }
  });
  addEventListener('wheel', () => exit(true), { once: true, passive: true });
}
