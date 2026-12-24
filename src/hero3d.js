import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Shape, Vector2, ExtrudeGeometry, Mesh,
  MeshPhysicalMaterial, Color, DirectionalLight, AmbientLight, PMREMGenerator, PlaneGeometry,
  ShadowMaterial, RingGeometry, MeshBasicMaterial, DoubleSide, PCFSoftShadowMap, BufferGeometry,
  Float32BufferAttribute, PointsMaterial, Points, NoToneMapping,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { logoParts, COLORS } from './logo-geo.js';

const S = 0.0105; // svg units -> world units

export function createHero3D(canvas) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.replaceWith(Object.assign(document.createElement('img'), { src: `${import.meta.env.BASE_URL}mark.svg`, alt: '', className: 'hero-fallback' }));
    return { setLevel() {}, enter() {} };
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.25, 11);

  scene.add(new AmbientLight(0xffffff, 0.55));
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(1.5, 9, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  key.shadow.radius = 8;
  scene.add(key);
  const rim = new DirectionalLight(0xffe3d2, 0.6);
  rim.position.set(-5, 2, -3);
  scene.add(rim);

  // ---- logo ----
  const rig = new Group();
  const logo = new Group();
  rig.add(logo);
  scene.add(rig);
  // the logo keeps its own colours; on the dark stage navy turns pearl and blue lightens,
  // just like the light version of the mark
  const THEMES = {
    light: { navy: COLORS.navy, blue: COLORS.blue, orange: COLORS.orange, shadow: 0.07, idle: '#6E4FF0', env: 0.45 },
    dark: { navy: '#ECE8FA', blue: '#7FA6FF', orange: COLORS.orange, shadow: 0, idle: '#8B6CFF', env: 0.6 },
  };
  let theme = THEMES[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];
  const mats = {};
  for (const k of Object.keys(COLORS)) {
    mats[k] = new MeshPhysicalMaterial({ color: new Color(theme[k]), roughness: 0.38, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  }
  scene.environmentIntensity = theme.env;
  let star = null;
  for (const part of logoParts()) {
    const shape = new Shape(part.pts.map(([x, y]) => new Vector2((x - 262) * S, -(y - 245) * S)));
    const geo = new ExtrudeGeometry(shape, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 5, steps: 1 });
    geo.translate(0, 0, part.z * 0.06 - 0.15);
    const mesh = new Mesh(geo, mats[part.color]);
    mesh.castShadow = true;
    if (part.id === 'star') {
      geo.computeBoundingBox();
      const c = geo.boundingBox.getCenter(new Vector2());
      geo.translate(-c.x, -c.y, 0);
      mesh.position.set(c.x, c.y, 0);
      star = mesh;
    }
    logo.add(mesh);
  }

  // soft contact shadow
  const ground = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: theme.shadow }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2.7;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- orbiting dust in brand colours ----
  const N = 420, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), seeds = [];
  const palette = [new Color('#FFB547'), new Color('#FF5C8A'), new Color('#8B6CFF')];
  for (let i = 0; i < N; i++) {
    const s = { r: 2.6 + Math.random() * 1.6, a: Math.random() * Math.PI * 2, y: (Math.random() - 0.5) * 3.4, sp: 0.05 + Math.random() * 0.12 };
    seeds.push(s);
    const c = palette[i % 3];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  dustGeo.setAttribute('color', new Float32BufferAttribute(col, 3));
  const dust = new Points(dustGeo, new PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false }));
  scene.add(dust);

  // ---- voice waves (rings that ripple out from the logo) ----
  const waves = [];
  const ringGeo = new RingGeometry(1, 1.018, 128);
  const emit = (strength, hex) => {
    const m = new Mesh(ringGeo, new MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.55 * strength + 0.15, side: DoubleSide, depthWrite: false }));
    m.position.z = -0.4;
    m.scale.setScalar(1.9);
    rig.add(m);
    waves.push({ m, life: 0 });
  };

  // ---- layout ----
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 13.5 : 11;
    camera.updateProjectionMatrix();
  };
  fit();
  new ResizeObserver(fit).observe(canvas);

  // ---- interaction ----
  let mx = 0, my = 0, level = 0, target = 0, visible = true, entered = 0, enterStart = -1, lastWave = 0;
  addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
  rig.scale.setScalar(0.001);

  const ease = (t) => 1 - Math.pow(1 - t, 4);
  let t = 0, last = performance.now();
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible) return;
    t += dt;
    level += (target - level) * 0.2;

    if (enterStart >= 0) {
      entered = Math.min(1, (now - enterStart) / 1600);
      const e = ease(entered);
      rig.scale.setScalar(0.001 + e * (1 + level * 0.12));
      logo.rotation.y = (1 - e) * -2.4;
    }
    const floatY = reduce ? 0 : Math.sin(t * 0.9) * 0.08;
    rig.position.y = floatY + 0.1;
    rig.rotation.y += ((mx * 0.45) - rig.rotation.y) * 0.05;
    rig.rotation.x += ((my * 0.22) - rig.rotation.x) * 0.05;
    if (entered >= 1) rig.scale.setScalar(1 + level * 0.12);
    if (star) { star.rotation.z += dt * (0.4 + level * 9); star.scale.setScalar(1 + level * 0.6); }

    // waves: auto "breathing" pulse when idle, voice-driven when speaking
    const gap = level > 0.12 ? 0.18 : 2.6;
    if (entered >= 1 && !reduce && t - lastWave > gap) { emit(level > 0.12 ? Math.min(1, level) : 0.1, level > 0.12 ? '#FF5C8A' : theme.idle); lastWave = t; }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      w.life += dt / 2.4;
      w.m.scale.setScalar(1.9 + w.life * 3.2);
      w.m.material.opacity *= 0.985;
      if (w.life >= 1) { rig.remove(w.m); w.m.material.dispose(); waves.splice(i, 1); }
    }

    // dust orbit
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      s.a += dt * s.sp * (1 + level * 6);
      const r = s.r + level * 0.8;
      pos[i * 3] = Math.cos(s.a) * r;
      pos[i * 3 + 1] = s.y + Math.sin(t * 0.5 + i) * 0.05;
      pos[i * 3 + 2] = Math.sin(s.a) * r * 0.5 - 0.5;
    }
    dustGeo.attributes.position.needsUpdate = true;
    dust.material.opacity = 0.35 + entered * 0.4;

    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  // follow the theme toggle: ease every material to the new colour
  const from = {}, to = {};
  let blend = 1;
  new MutationObserver(() => {
    theme = THEMES[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];
    for (const k of Object.keys(mats)) { from[k] = mats[k].color.clone(); to[k] = new Color(theme[k]); }
    ground.material.opacity = theme.shadow;
    scene.environmentIntensity = theme.env;
    blend = 0;
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const tick = () => {
    requestAnimationFrame(tick);
    if (blend >= 1) return;
    blend = Math.min(1, blend + 0.035);
    for (const k of Object.keys(mats)) mats[k].color.copy(from[k]).lerp(to[k], 1 - Math.pow(1 - blend, 3));
  };
  requestAnimationFrame(tick);

  return {
    setLevel(v) { target = Math.min(1, v); },
    enter() { if (enterStart < 0) enterStart = performance.now(); },
  };
}
