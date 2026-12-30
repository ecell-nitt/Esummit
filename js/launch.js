/* The launch: a toon-shaded Three.js scene drawn over the title.
   The rocket sits exactly where the "i" of Summit would be, so it is
   placed from the measured position of #slot in the page. */
(() => {
  const canvas = document.getElementById('sky'), slot = document.getElementById('slot'), stage = document.querySelector('.stage');
  if (!window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let gl;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }                                   // the SVG rocket in the title stays

  const VIEW = 10, FOV = 24;                              // the screen is 10 world units tall at z = 0
  const DIST = VIEW / 2 / Math.tan(FOV * Math.PI / 360);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
  cam.position.z = DIST;

  /* Two flat tones and a hard edge, so 3D reads like the printed logo */
  const toon = (lit, shade, o = {}) => new THREE.ShaderMaterial({
    uniforms: { lit: { value: new THREE.Color().setStyle(lit, '') }, shade: { value: new THREE.Color().setStyle(shade, '') }, edge: { value: o.edge ?? .1 }, wash: { value: 0 } },
    vertexShader: `varying vec3 n;
      void main(){ vec4 p=vec4(position,1.); vec3 m=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p; m=mat3(instanceMatrix)*m;
      #endif
      n=normalize(normalMatrix*m); gl_Position=projectionMatrix*modelViewMatrix*p; }`,
    fragmentShader: `varying vec3 n; uniform vec3 lit,shade; uniform float edge,wash;
      void main(){ float d=dot(normalize(n),normalize(vec3(-.55,.75,.5)));
      vec3 c=mix(shade,lit,smoothstep(edge-.63,edge+.54,d));
      c+=.09*pow(1.-abs(normalize(n).z),3.);
      gl_FragColor=vec4(mix(c,vec3(.98,.965,.92),wash),1.); }`,
    side: o.side ?? THREE.FrontSide
  });
  const flat = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

  const lathe = (pts, seg = 56) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(48).map(v => (v.x = Math.max(0, v.x), v)).sort((a, b) => a.y - b.y), seg);

  /* Rocket (craft.js), lit like a product shot */
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02;
  const env = Craft.studio(gl), rocket = Craft.rocket(env, { shine: .8 });
  const sun = new THREE.DirectionalLight('#fffbe9', 1.5), kick = new THREE.DirectionalLight('#d5fa51', 1.6);
  sun.position.set(-5, 6, 7); kick.position.set(6, -1, -2);
  scene.add(rocket, sun, kick);

  /* Launch pad: the three rings of the bulb's screw base */
  const pad = new THREE.Group();
  const pill = r => { const h = .058, a = []; for (let i = 0; i <= 14; i++) { const t = -Math.PI / 2 + Math.PI * i / 14; a.push(new THREE.Vector2(r - h + Math.cos(t) * h, Math.sin(t) * h)); } return new THREE.LatheGeometry([new THREE.Vector2(0, -h), ...a, new THREE.Vector2(0, h)], 56); };
  [.4, .4, .4].forEach((r, i) => { const m = new THREE.Mesh(pill(r), rocket.userData.steel); m.position.y = -.135 - i * .148; pad.add(m); });
  scene.add(pad);

  /* Smoke: every puff knows where it ends up, so the cloud is a function of scroll */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const COLS = 17, ROWS = 9, puffs = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    puffs.push({ u: (c + .5 + (rnd() - .5) * .9) / COLS - .5, v: (r + .4 + (rnd() - .5) * .8) / ROWS - .5, z: -.6 + rnd() * 2.6, s: .85 + rnd() * .6, born: .1 + .3 * (r / ROWS) + rnd() * .1, w: rnd() * 6.28 });
  }
  const IDLE = 34, vapour = Array.from({ length: IDLE }, (_, i) => ({ side: i % 2 ? 1 : -1, off: rnd(), rate: .07 + rnd() * .06, far: .5 + rnd() * 1.3, lift: rnd() * .3, s: .1 + rnd() * .13, z: (rnd() - .35) * .9 }));
  const smokeMat = toon('#fffdf6', '#e5c9ad', { edge: -.2 });
  const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, innerWidth<760 ? 3 : 4), smokeMat, puffs.length + IDLE);
  cloud.frustumCulled = false; scene.add(cloud);

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => 1 - Math.pow(1 - x, 3);
  /* Opening: the rocket comes in from above and lands as the i */
  const LAND = 1.45; let t0 = 0, landed = scrollY > innerHeight * .15;
  let W = 1, H = 1, wide = 16, size = 3, bx = 0, by = 0, p = 0, mx = 0, tx = 0;

  function measure() {
    const o = stage.getBoundingClientRect(), t = slot.getBoundingClientRect(), k = VIEW / o.height;
    W = o.width; H = o.height; wide = W * k;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    gl.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    const fs = parseFloat(getComputedStyle(slot).fontSize) * k;
    size = fs * .97;
    bx = (t.left + t.width/2 - o.left - W/2) * k;
    by = (H/2 - t.bottom + o.top) * k + fs * .02;
  }

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), K = new THREE.Vector3();
  function draw(ms) {
    const t = ms / 1000;
    p += (LAUNCH.p - p) * .16;
    if (Math.abs(LAUNCH.p - p) < .0004) p = LAUNCH.p;
    mx += (tx - mx) * .06;

    const heat = clamp((p - .015) / .1), up = clamp((p - .1) / .52), rise = up * up * (1 + up) * 7.5;
    let away = 0, dust = 0;
    if (!landed) {
      const q = clamp((t - t0) / LAND); away = Math.pow(1 - q, 2.3);
      if (q >= 1) { landed = t; window.dispatchEvent(new Event('landed')); }
    }
    if (typeof landed === 'number') dust = Math.exp(-(t - landed) * 1.9);
    const shake = heat * (1 - up) * .022 * size + (dust > .5 ? (dust - .5) * .05 * size : 0);
    rocket.scale.setScalar(size * (1 + away * .9));
    rocket.position.set(bx + Math.sin(t * 61) * shake, by + rise + away * 13 + Math.sin(t*2)*.035 + Math.sin(t * 47) * shake * .5, .2 + away * 4);
    cam.position.y = up*up*3;
    cam.position.x = bx*up*.44;
    cam.position.z = DIST - 2*heat*(1-up);
    rocket.rotation.set(.05 + away * .5, mx * .75 + up * 2.2 + away * 5 + Math.sin(t * .5) * .12, -mx * .07 + away * .35);
    rocket.userData.burn(t, away > .002 || !landed ? .3 + away * 1.1 : heat > .01 ? .12 + heat * .34 + up * 2.2 : 0);
    pad.scale.setScalar(size); pad.position.set(bx, by, 0);

    let i = 0;
    for (const q of puffs) {
      const a = clamp((p - q.born) / .36), e = ease(a);
      const gx = q.u * (wide + 3), gy = q.v * (VIEW + 2.6);
      V.set(bx + (gx - bx) * e, by - size * .35 + (gy - by + size * .35) * e * (.55 + .45 * a) + Math.sin(t * .7 + q.w) * .05 * a, q.z);
      K.setScalar(a <= 0 ? 0 : Math.max(wide / COLS, VIEW / ROWS) * 1.28 * q.s * (.18 + .95 * e));
      cloud.setMatrixAt(i++, M.compose(V, Q, K));
    }
    const hush = (1 - clamp((p - .1) / .15)) * (landed ? 1 : .001), burst = dust * 1.5;
    for (const v of vapour) {
      const a = (t * v.rate * (1 + heat * 2) + v.off) % 1;
      V.set(bx + v.side * size * (.16 + v.far * ease(a) * .62 + v.far * (1 - dust) * dust * 1.6), by - size * (.5 - v.lift * a * .5), v.z * size * .5);
      K.setScalar(size * v.s * Math.sin(Math.PI * Math.min(1, a * 1.02)) * hush * (1 + heat * .6 + burst));
      cloud.setMatrixAt(i++, M.compose(V, Q, K));
    }
    cloud.instanceMatrix.needsUpdate = true;
    smokeMat.uniforms.wash.value = clamp((p - .66) / .34) * .7;
    gl.render(scene, cam);
  }

  let on = true, raf = 0;
  const loop = ms => { raf = 0; if (!on) return; if (!window.TRIP?.live && !document.documentElement.classList.contains('crossing')) draw(ms);   // hidden behind the flight
    raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(stage);
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; }, { passive: true });
  new ResizeObserver(measure).observe(stage);
  new ResizeObserver(measure).observe(slot.parentNode);

  document.fonts.ready.then(() => {
    const go = () => { t0 = performance.now() / 1000 + .15; };
    measure();
    if (document.documentElement.classList.contains('crossing')) { t0 = Infinity; addEventListener('crossed', go, { once: true }); const late = setInterval(() => { if (t0 !== Infinity) clearInterval(late); else if (!document.documentElement.classList.contains('crossing')) go(); }, 500); } else go();
    draw(performance.now());
    document.documentElement.classList.add('gl');
    raf = raf || requestAnimationFrame(loop);
  });
  // The title widens for a second on load; follow it
  const follow = () => { let n = 0; const id = setInterval(() => { measure(); if (++n > 24) clearInterval(id); }, 60); };
  follow(); addEventListener('crossed', follow, { once: true });
})();
