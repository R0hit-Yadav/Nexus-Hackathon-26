import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  ShaderMaterial, Points, AdditiveBlending, Color,
} from 'three';

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uLevel;
  uniform vec2 uMouse;
  uniform float uPR;
  attribute float aSeed;
  varying float vMix;
  varying float vAlpha;

  // 3D simplex-ish noise (Ashima / Ian McEwan, MIT)
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main(){
    vec3 p = position;
    float t = uTime * 0.25;
    float n = snoise(p * 1.4 + vec3(t, t * 0.7, -t));
    float n2 = snoise(p * 3.2 - vec3(t * 2.0));
    float amp = 0.18 + uLevel * 0.9;
    float d = n * amp + n2 * (0.04 + uLevel * 0.35);
    // mouse pull
    vec3 m = vec3(uMouse * 1.2, 0.6);
    float pull = smoothstep(1.6, 0.0, distance(normalize(p), normalize(m))) * 0.18;
    p += normalize(p) * (d + pull);
    vMix = clamp(n * 0.5 + 0.5 + uLevel * 0.3, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = (1.4 + aSeed * 2.2) * (1.0 + uLevel * 1.4);
    gl_PointSize = size * uPR * (6.0 / -mv.z);
    vAlpha = 0.35 + 0.65 * smoothstep(-1.0, 1.0, p.z);
  }
`;

const frag = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
  varying float vMix; varying float vAlpha;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, r);
    vec3 col = vMix < 0.5 ? mix(uC, uB, vMix * 2.0) : mix(uB, uA, (vMix - 0.5) * 2.0);
    gl_FragColor = vec4(col, glow * vAlpha * 0.9);
  }
`;

export function createOrb(canvas) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return { setLevel() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 5.2;

  const count = innerWidth < 700 ? 9000 : 18000;
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.04;
    pos[i * 3] = Math.cos(th) * rad * jitter;
    pos[i * 3 + 1] = y * jitter;
    pos[i * 3 + 2] = Math.sin(th) * rad * jitter;
    seed[i] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));

  const uniforms = {
    uTime: { value: 0 }, uPR: { value: Math.min(devicePixelRatio, 1.75) }, uLevel: { value: 0 }, uMouse: { value: [0, 0] },
    uA: { value: new Color('#ffb547') }, uB: { value: new Color('#ff5c8a') }, uC: { value: new Color('#8b6cff') },
  };
  const mat = new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const orb = new Points(geo, mat);
  orb.scale.setScalar(1.12);
  scene.add(orb);

  const place = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // sit to the right on wide screens, centred behind text on narrow ones
    orb.position.x = w > 900 ? 2.05 * Math.min(1.25, (w / h) / 1.6) : 0;
    orb.position.y = w > 900 ? 0.15 : 0.9;
    orb.scale.setScalar(w > 900 ? 1.12 : 0.85);
  };
  place();
  addEventListener('resize', place);

  let mx = 0, my = 0, level = 0, target = 0, visible = true, last = performance.now(), t = 0;
  addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = -(e.clientY / innerHeight) * 2 + 1; });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);

  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!visible) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    t += reduce ? dt * 0.2 : dt;
    level += (target - level) * 0.15;
    uniforms.uTime.value = t;
    uniforms.uLevel.value = level;
    const um = uniforms.uMouse.value;
    um[0] += (mx - um[0]) * 0.05; um[1] += (my - um[1]) * 0.05;
    orb.rotation.y += dt * (0.08 + level * 0.6);
    orb.rotation.x = um[1] * 0.25;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  return { setLevel(v) { target = Math.min(1, v); } };
}
