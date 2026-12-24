import { PROMPTS, FILLERS } from './data.js';
import { icon } from './icons.js';

let micPromise = null;
export function getMic() {
  if (!micPromise) {
    micPromise = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then((stream) => {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.75;
      src.connect(analyser);
      const time = new Uint8Array(analyser.fftSize);
      const freq = new Uint8Array(analyser.frequencyBinCount);
      const level = () => {
        analyser.getByteTimeDomainData(time);
        let sum = 0;
        for (let i = 0; i < time.length; i++) { const v = (time[i] - 128) / 128; sum += v * v; }
        return Math.min(1, Math.sqrt(sum / time.length) * 4);
      };
      return { stream, ctx, analyser, time, freq, level };
    });
    micPromise.catch(() => { micPromise = null; });
  }
  return micPromise;
}

const DURATION = 30;
const CIRC = 2 * Math.PI * 54;

export function initBooth({ onLevel, toast }) {
  const $ = (id) => document.getElementById(id);
  const promptEl = $('prompt'), timeEl = $('time'), ring = $('ring'), rec = $('rec'), status = $('booth-status');
  const transcriptEl = $('transcript'), report = $('report'), how = $('how'), wave = $('wave');
  const wctx = wave.getContext('2d');
  let cat = 'impromptu', idx = 0, state = 'idle', timer = 0, start = 0, raf = 0;
  let finalText = '', recog = null, recorder = null, chunks = [], audioUrl = null, lastScore = null;

  ring.style.strokeDasharray = CIRC;

  const setPrompt = (next) => {
    const list = PROMPTS[cat];
    idx = next ?? (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    promptEl.textContent = list[idx];
    promptEl.classList.remove('flip'); void promptEl.offsetWidth; promptEl.classList.add('flip');
  };
  document.querySelectorAll('.booth-cats button').forEach((b) => b.addEventListener('click', () => {
    if (state === 'live') return;
    document.querySelectorAll('.booth-cats button').forEach((x) => x.classList.toggle('on', x === b));
    cat = b.dataset.cat; setPrompt(0);
  }));
  $('shuffle').addEventListener('click', () => state !== 'live' && setPrompt());

  // idle waveform: gentle breathing circle
  const drawWave = (mic) => {
    const W = wave.width, H = wave.height, cx = W / 2, cy = H / 2;
    wctx.clearRect(0, 0, W, H);
    const bars = 72;
    let data = null;
    if (mic) { mic.analyser.getByteFrequencyData(mic.freq); data = mic.freq; }
    const now = performance.now() / 1000;
    for (let i = 0; i < bars; i++) {
      const a = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const v = data ? data[Math.floor((i < bars / 2 ? i : bars - i) * 3) + 2] / 255 : (Math.sin(now * 2 + i * 0.4) + 1) * 0.06;
      const r0 = 72, r1 = r0 + 8 + v * 62;
      const grad = wctx.createLinearGradient(cx, cy - r1, cx, cy + r1);
      grad.addColorStop(0, '#FFB547'); grad.addColorStop(0.5, '#FF5C8A'); grad.addColorStop(1, '#8B6CFF');
      wctx.strokeStyle = grad; wctx.lineWidth = 3.2; wctx.lineCap = 'round';
      wctx.beginPath();
      wctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      wctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      wctx.stroke();
    }
  };
  let idleRaf = 0;
  const idle = () => { drawWave(null); idleRaf = requestAnimationFrame(idle); };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(idleRaf);
    if (e.isIntersecting && state !== 'live') idle();
  }).observe(wave);

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const renderTranscript = (interim = '') => {
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    let html = esc(finalText);
    const re = new RegExp(`\\b(${FILLERS.map((f) => f.replace(' ', '\\s')).join('|')})\\b`, 'gi');
    html = html.replace(re, '<mark>$1</mark>');
    transcriptEl.innerHTML = (html || interim) ? `${html} <span class="interim">${esc(interim)}</span>` : '<span class="dim">Listening… start speaking.</span>';
    transcriptEl.scrollTop = transcriptEl.scrollHeight;
  };

  const startRecog = () => {
    if (!SR) return;
    recog = new SR();
    recog.lang = 'en-IN';
    recog.continuous = true;
    recog.interimResults = true;
    recog.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript.trim() + ' ';
        else interim += r[0].transcript;
      }
      renderTranscript(interim);
    };
    recog.onend = () => { if (state === 'live') { try { recog.start(); } catch {} } };
    recog.onerror = () => {};
    try { recog.start(); } catch {}
  };

  const begin = async () => {
    let mic;
    try {
      status.textContent = 'Allow microphone access to begin…';
      mic = await getMic();
      if (mic.ctx.state === 'suspended') await mic.ctx.resume();
    } catch {
      status.textContent = 'Microphone blocked. Allow it in your browser settings, or practise with the timer only.';
      toast('Microphone unavailable: running timer-only practice');
    }
    // countdown
    state = 'count';
    rec.disabled = true;
    report.hidden = true; how.hidden = false;
    for (const n of ['3', '2', '1']) { timeEl.textContent = n; timeEl.classList.add('go'); await new Promise((r) => setTimeout(r, 650)); }
    timeEl.classList.remove('go');
    state = 'live';
    rec.disabled = false;
    rec.innerHTML = `${icon('Square', 16)}<span>Stop</span>`; rec.classList.add('live');
    status.textContent = SR ? 'Listening live. Speak naturally.' : 'Recording. Live transcript needs Chrome or Edge.';
    finalText = ''; renderTranscript();
    cancelAnimationFrame(idleRaf);
    if (mic) {
      chunks = [];
      try {
        recorder = new MediaRecorder(mic.stream);
        recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        recorder.start();
      } catch { recorder = null; }
      startRecog();
    }
    start = performance.now();
    const tick = () => {
      const el = (performance.now() - start) / 1000;
      const left = Math.max(0, DURATION - el);
      timeEl.textContent = Math.ceil(left);
      ring.style.strokeDashoffset = CIRC * (el / DURATION);
      ring.style.stroke = left < 5 ? '#FFB547' : '#FF5C8A';
      if (mic) { drawWave(mic); onLevel(mic.level()); } else drawWave(null);
      if (left <= 0) return finish();
      raf = requestAnimationFrame(tick);
    };
    tick();
  };

  const finish = () => {
    if (state !== 'live') return;
    state = 'idle';
    cancelAnimationFrame(raf);
    onLevel(0);
    const spoken = Math.min(DURATION, (performance.now() - start) / 1000);
    if (recog) { try { recog.stop(); } catch {} recog = null; }
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        audioUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      };
      recorder.stop();
    }
    rec.innerHTML = `${icon('RotateCcw', 17)}<span>Go again</span>`; rec.classList.remove('live');
    status.textContent = 'Nice. Read your report, then try another prompt.';
    timeEl.innerHTML = icon('Check', 64, 2);
    ring.style.strokeDashoffset = 0; ring.style.stroke = '#8B6CFF';
    idle();
    // finalise any trailing interim text after a short grace period
    setTimeout(() => score(spoken), 600);
  };

  const score = (spoken) => {
    const text = finalText.trim().toLowerCase();
    const words = text ? text.split(/\s+/).length : 0;
    let fillers = 0;
    for (const f of FILLERS) {
      const m = text.match(new RegExp(`\\b${f.replace(' ', '\\s')}\\b`, 'g'));
      if (m) fillers += m.length;
    }
    const wpm = spoken > 3 ? Math.round((words / spoken) * 60) : 0;
    const paceScore = words ? Math.max(0, 100 - Math.abs(145 - wpm) * 1.1) : 0;
    const fillerScore = words ? Math.max(0, 100 - (fillers / words) * 100 * 6) : 0;
    const presence = Math.min(100, (spoken / DURATION) * 100);
    const total = SR && words ? Math.round(paceScore * 0.4 + fillerScore * 0.35 + presence * 0.25) : Math.round(presence * 0.8);

    const tips = [];
    if (!SR) tips.push('Open this page in Chrome or Edge for a live transcript and full scoring.');
    else if (!words) tips.push('We could not hear words clearly. Move closer to the mic and try again.');
    else {
      if (wpm > 170) tips.push(`You spoke at ${wpm} wpm. Slow down and let key lines land with a pause.`);
      else if (wpm < 115) tips.push(`At ${wpm} wpm you have room to add energy. Push the pace a little.`);
      else tips.push(`Pace of ${wpm} wpm is right in the confident zone.`);
      if (fillers > 2) tips.push(`${fillers} filler words. Replace them with a silent pause: it sounds more confident.`);
      else tips.push('Very few fillers. Clean delivery.');
    }
    if (presence < 70) tips.push('You stopped early. Try to fill the full 30 seconds with a clear close.');
    else tips.push('Finish with one strong line people will remember.');

    $('r-wpm').textContent = wpm; $('r-words').textContent = words; $('r-fill').textContent = fillers; $('r-score').textContent = total;
    $('r-tips').innerHTML = tips.map((t) => `<li>${t}</li>`).join('');
    lastScore = { wpm, words, fillers, total, prompt: promptEl.textContent };
    report.hidden = false; how.hidden = true;
    $('r-play').hidden = !recorder;
  };

  rec.addEventListener('click', () => {
    if (state === 'idle') begin();
    else if (state === 'live') finish();
  });

  $('r-play').addEventListener('click', () => {
    if (!audioUrl) return toast('Recording is still processing…');
    new Audio(audioUrl).play();
  });

  $('r-card').addEventListener('click', async () => {
    if (!lastScore) return;
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    const g = c.getContext('2d');
    g.fillStyle = '#07060D'; g.fillRect(0, 0, 1080, 1350);
    const rg = g.createRadialGradient(780, 300, 0, 780, 300, 760);
    rg.addColorStop(0, 'rgba(255,92,138,.30)'); rg.addColorStop(0.5, 'rgba(139,108,255,.14)'); rg.addColorStop(1, 'rgba(7,6,13,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 1080, 1350);
    const logo = new Image();
    logo.src = `${import.meta.env.BASE_URL}mark-light.svg`;
    await new Promise((r) => { logo.onload = r; logo.onerror = r; });
    if (logo.naturalWidth) g.drawImage(logo, 90, 90, 78, 90);
    g.fillStyle = '#FFFFFF'; g.font = '700 46px Satoshi, sans-serif';
    g.fillText('Interact', 186, 152);
    const w = g.measureText('Interact').width;
    g.fillStyle = '#F26B35'; g.fillText('Up', 186 + w, 152);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = 'italic 40px "Instrument Serif", serif';
    g.fillText('30-second speaker booth', 90, 330);
    const sg = g.createLinearGradient(70, 0, 760, 0);
    sg.addColorStop(0, '#FFB547'); sg.addColorStop(0.5, '#FF5C8A'); sg.addColorStop(1, '#8B6CFF');
    g.fillStyle = sg; g.font = '800 380px "Cabinet Grotesk", sans-serif';
    g.fillText(String(lastScore.total), 70, 690);
    g.fillStyle = '#FFFFFF'; g.font = '700 56px "Cabinet Grotesk", sans-serif';
    g.fillText('stage score', 90, 780);
    g.font = 'italic 44px "Instrument Serif", serif'; g.fillStyle = 'rgba(255,255,255,.85)';
    const words = `“${lastScore.prompt}”`.split(' '); let line = '', y = 900;
    for (const wd of words) { if (g.measureText(line + wd).width > 880) { g.fillText(line, 90, y); line = ''; y += 56; } line += wd + ' '; }
    g.fillText(line, 90, y);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 1130); g.lineTo(990, 1130); g.stroke();
    const stats = [[lastScore.wpm, 'words / min'], [lastScore.words, 'words'], [lastScore.fillers, 'fillers']];
    stats.forEach(([v, l], i) => {
      g.fillStyle = '#FFFFFF'; g.font = '800 72px "Cabinet Grotesk", sans-serif'; g.fillText(String(v), 90 + i * 320, 1225);
      g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 30px Satoshi, sans-serif'; g.fillText(l, 90 + i * 320, 1272);
    });
    const a = document.createElement('a');
    a.download = `interactup-stage-score-${lastScore.total}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    toast('Score card saved. Share it and tag @interactup');
  });
}
