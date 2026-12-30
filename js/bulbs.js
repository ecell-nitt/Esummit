/* The first screen stands in front of a wall of small light bulbs, the ones from E-Cell's logo.
   The site opens on a dark wall: one bulb lights, the light spreads, the bulbs write a line, then the page arrives.
   With a mouse the wall then stays and can be painted with light: a click sends a ring across it, the rocket's landing too.
   On phones and tablets the wall leaves after the opening and the background stays plain.
   How bright each bulb is gets worked out here; one WebGL2 shader draws them all. */
(() => {
  const root = document.documentElement, stage = document.querySelector('.stage'), $ = q => document.querySelector(q);
  const opening = root.classList.contains('crossing');
  const stays = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!opening && !stays) return;
  const arrive = () => { root.classList.remove('crossing', 'arriving'); dispatchEvent(new Event('crossed')); };
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) { arrive(); return; }
  const canvas = document.createElement('canvas');
  canvas.id = 'wall'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { arrive(); return; }
  stage.prepend(canvas);

  const FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D heat; uniform vec2 grid, shift; uniform float cell, high; out vec4 o;
  vec3 ramp(float h){ vec3 lime=vec3(.72,.93,.2), gold=vec3(1.,.74,.08), hot=vec3(1.,.95,.74); return h<.55?mix(lime,gold,smoothstep(.12,.55,h)):mix(gold,hot,smoothstep(.55,1.,h)); }
  float at(vec2 q){ return texture(heat,(q+.5)/grid).r; }
  void main(){
    vec2 p=(vec2(gl_FragCoord.x,high-gl_FragCoord.y)-shift)/cell, c=floor(p), f=p-c-.5;
    float h=texelFetch(heat,ivec2(clamp(c,vec2(0.),grid-1.)),0).r, d=length(f), aa=1.4/cell;
    // light that spills onto the neighbours
    vec2 q=p-.5; float s=at(q)*.34+(at(q+vec2(1.1,.4))+at(q+vec2(-.4,1.1))+at(q+vec2(-1.1,-.4))+at(q+vec2(.4,-1.1)))*.12+(at(q+vec2(2.3,-1.))+at(q+vec2(1.,2.3))+at(q+vec2(-2.3,1.))+at(q+vec2(-1.,-2.3)))*.045;
    vec3 glow=ramp(s*.8)*s*s*.62;
    // a small glass ball with a shine on its shoulder
    float r=.27+.07*h, ball=1.-smoothstep(r-aa,r+aa,d), dome=sqrt(max(0.,1.-d*d/(r*r)));
    vec3 glass=vec3(.115,.13,.088)*(.55+.75*dome)+vec3(.3,.33,.24)*(1.-smoothstep(.02,.1,length(f+vec2(.09,.1))));
    glass+=ramp(s)*s*.35*(1.-dome);
    vec3 on=ramp(h)*(.72+.5*dome); on=mix(on,vec3(1.,.98,.88),smoothstep(.17,0.,d)*smoothstep(.35,.9,h));
    vec3 b=mix(glass,on,smoothstep(.04,.42,h));
    float a=ball*mix(.62,1.,smoothstep(0.,.3,h+s));
    o=vec4(b*a+glow*(1.-ball*.55),a+(1.-a)*min(.5,s*s*.5));
  }`;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); arrive(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const slotA = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(slotA); gl.vertexAttribPointer(slotA, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['grid', 'shift', 'cell', 'high'].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

  let W = 1, H = 1, cell = 16, cols = 1, rows = 1, ox = 0, oy = 0, ratio = 1, thrift = 1;
  let heat = new Float32Array(1), cool = heat, dim = heat, words = heat, bytes = new Uint8Array(1);
  function measure() {
    const o = stage.getBoundingClientRect(); W = o.width; H = o.height; if (!W || !H) return;
    cell = W < 760 ? Math.max(8, W / 46) : Math.max(15, Math.min(W / 88, H / 46));
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell); ox = (W - cols * cell) / 2; oy = (H - rows * cell) / 2;
    ratio = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5) * thrift;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const n = cols * rows; heat = new Float32Array(n); bytes = new Uint8Array(n); words = new Float32Array(n);
    cool = Float32Array.from({ length: n }, () => .95 + Math.random() * 1.7);
    // Bulbs behind small text stay low so that it is always easy to read
    dim = new Float32Array(n).fill(1);
    ['.deck .pitch', '.deck .clock', '.theme-tagline', '.edition'].forEach(q => { const r = $(q)?.getBoundingClientRect(); if (!r?.width) return;
      const x0 = (r.left - o.left - ox) / cell - 1, x1 = (r.right - o.left - ox) / cell + 1, y0 = (r.top - o.top - oy) / cell - 1, y1 = (r.bottom - o.top - oy) / cell + 1;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const away = Math.hypot(Math.max(x0 - x - .5, x + .5 - x1, 0), Math.max(y0 - y - .5, y + .5 - y1, 0)), k = Math.min(1, away / 9); dim[y * cols + x] = Math.min(dim[y * cols + x], .16 + .84 * k * k * (3 - 2 * k)); } });
    write();
  }
  /* The line the bulbs write during the opening */
  function write() {
    const lines = W < 760 ? ['DARE', 'TO BE', 'DIFFERENT'] : ['DARE TO BE', 'DIFFERENT'], k = 6, c = document.createElement('canvas'); c.width = cols * k; c.height = rows * k;
    const g = c.getContext('2d', { willReadFrequently: true }), wide = cols * k * (W < 760 ? .93 : .84), tall = W < 760 ? cols * k * .3 : Math.min(rows * k * .32, cols * k * .2);
    g.fillStyle = '#fff'; g.font = `900 100px Anybody`; g.textBaseline = 'alphabetic';
    lines.forEach((l, i) => { const m = g.measureText(l), full = lines.length === 3 && i < 2 ? wide * (i ? .62 : .5) : wide, sx = full / m.width, sy = tall / 72;
      g.setTransform(sx, 0, 0, sy, (c.width - full) / 2, c.height / 2 + (i - (lines.length - 1) / 2) * tall * 1.32 + tall / 2); g.fillText(l, 0, 0); });
    const px = g.getImageData(0, 0, c.width, c.height).data;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += px[((y * k + j) * c.width + x * k + i) * 4 + 3]; words[y * cols + x] = Math.max(0, Math.min(1, (s / (k * k * 255) - .28) * 2.2)); }
  }

  /* ---------- Ways to switch bulbs on ---------- */
  const waves = [];
  const ring = (x, y, power = 1, speed = 34, width = 3.4) => { if (waves.length < 8) waves.push({ x: (x - ox) / cell, y: (y - oy) / cell, r: 0, power, speed: speed * (W < 760 ? .8 : 1), width }); };
  function touch(x, y, power, size) {                  // a soft round patch, in screen pixels
    const cx = (x - ox) / cell, cy = (y - oy) / cell, x0 = Math.max(0, Math.floor(cx - size)), x1 = Math.min(cols - 1, Math.ceil(cx + size)), y0 = Math.max(0, Math.floor(cy - size)), y1 = Math.min(rows - 1, Math.ceil(cy + size));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy) / size; if (d < 1) { const n = j * cols + i, v = power * Math.pow(1 - d, .85); if (v > heat[n]) heat[n] += (v - heat[n]) * .6; } }
  }
  const stroke = (a, b, power, size) => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (cell * .8))); for (let i = 1; i <= n; i++) touch(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, power, size); };

  const mouse = { x: 0, y: 0, last: -1e9 }, brush = { x: 0, y: 0 }, walker = { x: 0, y: 0 };
  let left = false, phase = opening ? 'dark' : 'live', ready = document.readyState !== 'loading', began = 0, first = 0, then = 0, raf = 0, near = true, asleep = false, frames = 0, slow = 0, nextRing = 0, spread = 0, calm = 0;
  document.addEventListener('DOMContentLoaded', () => { ready = true; });

  function draw(now) {
    raf = 0; if (left) { canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    if (!near || document.hidden) return;
    if ((phase === 'dark' || phase === 'write') && !root.classList.contains('crossing')) { phase = 'live'; dispatchEvent(new Event('crossed')); if (!stays) { left = true; } }      // the page is already showing: no second opening
    const dt = Math.min(.05, (now - (then || now)) / 1000), t = now / 1000;
    if (then && phase === 'live') { frames++; if (dt > .026) slow++; if (frames === 70) { if (slow > 40 && thrift > .5) { thrift *= .7; measure(); } frames = slow = 0; } }      // slow machine: fewer pixels
    then = now; first ||= now;
    if (window.TRIP?.live) { asleep = true; return; }
    const n = heat.length;
    for (let i = 0; i < n; i++) heat[i] *= Math.exp(-dt * cool[i]);

    const mx = Math.floor(cols / 2), my = Math.floor(rows / 2), one = my * cols + mx;
    if (phase === 'dark') {                            // one bulb, breathing until the page has loaded
      if (!began && ready) began = now;
      heat[one] = Math.min(1, (now - first) / 260) * (.86 + .14 * Math.sin(t * 7));
      if (began && now - began > 480 && now - first > 700 || now - first > 4500) { phase = 'write'; began = now; ring(W / 2, H / 2, .95, 58, 4); spread = 0; }
    } else if (phase === 'write') {
      spread += dt * 58;
      const age = (now - began) / 1000, all = Math.min(1, spread / 6);
      for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) if (words[i] > .05 && Math.hypot(x - mx, y - my) < spread) heat[i] = Math.max(heat[i], words[i] * (.74 + .2 * Math.sin(t * 5 + x * .35 + y * .2)) * all);
      if (age > 1.75 || scrollY > 40) {
        phase = 'live'; ring(W / 2, H / 2, 1, 62, 6);
        if (!stays) { canvas.classList.add('leaving'); setTimeout(() => { left = true; }, 750); }
        root.classList.remove('crossing'); root.classList.add('arriving'); dispatchEvent(new Event('crossed')); setTimeout(() => root.classList.remove('arriving'), 420);
        nextRing = now + 9000; mouse.last = Math.max(mouse.last, now - 1500);
      }
    } else {
      const away = window.LAUNCH?.p || 0;
      if (!stays) nextRing = Infinity;
      else if (now - mouse.last < 1400) { const to = { x: brush.x + (mouse.x - brush.x) * Math.min(1, dt * 22), y: brush.y + (mouse.y - brush.y) * Math.min(1, dt * 22) }, v = Math.hypot(to.x - brush.x, to.y - brush.y); stroke(brush, to, .98, 2.6 + Math.min(3.4, v / cell * 1.5)); brush.x = to.x; brush.y = to.y; walker.x = to.x; walker.y = to.y; }
      else if (now - mouse.last > 2600 && away < .01) {  // nobody there: a light goes for a walk
        const gx = W * (.5 + .44 * Math.sin(t * .43)), gy = H * (.44 + .34 * Math.sin(t * .71 + 1)), to = { x: walker.x + (gx - walker.x) * Math.min(1, dt * 1.6), y: walker.y + (gy - walker.y) * Math.min(1, dt * 1.6) };
        stroke(walker, to, .95, W < 760 ? 3.8 : 4.2); walker.x = to.x; walker.y = to.y; brush.x = to.x; brush.y = to.y;
      }
      const s = slot.getBoundingClientRect();
      if (now > nextRing || away > .015 && away < .5 && now > nextRing - 7600) { ring(s.left + s.width / 2, s.bottom - stage.getBoundingClientRect().top, away > .015 ? 1 : .62, away > .015 ? 52 : 26, away > .015 ? 5 : 3); nextRing = now + 8000; }
    }
    for (let w = waves.length - 1; w >= 0; w--) {
      const q = waves[w]; q.r += q.speed * dt; const fade = q.power * Math.max(0, 1 - q.r / (Math.hypot(cols, rows) * 1.02));
      if (fade <= .02) { waves.splice(w, 1); continue; }
      for (let y = 0, i = 0; y < rows; y++) { const dy = y + .5 - q.y; if (Math.abs(dy) > q.r + q.width) { i += cols; continue; } for (let x = 0; x < cols; x++, i++) { const e = Math.abs(Math.hypot(x + .5 - q.x, dy) - q.r) / q.width; if (e < 1) { const v = fade * (1 - e); if (v > heat[i]) heat[i] = v; } } }
    }
    if (phase === 'live' && stays) {
      calm = Math.min(1, calm + dt * .7);              // slow waves of low light, so the wall is never dead
      for (let y = 0, i = 0; y < rows; y++) { const b = y * .13 - t * .33, d = y * .047 + t * .21; for (let x = 0; x < cols; x++, i++) {
        const v = Math.sin(x * .085 + b + 1.7 * Math.sin(x * .031 + d)) * Math.sin(x * .052 - t * .27 + y * .09), tw = .8 + .2 * Math.sin(t * cool[i] * 1.6 + i);
        bytes[i] = Math.min(255, Math.max(heat[i], v > .18 ? (v - .18) * .58 * tw * calm : 0) * dim[i] * 255); } }
    } else for (let i = 0; i < n; i++) bytes[i] = Math.min(255, heat[i] * 255);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.uniform2f(U.grid, cols, rows); gl.uniform2f(U.shift, ox * ratio, oy * ratio); gl.uniform1f(U.cell, cell * ratio); gl.uniform1f(U.high, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(draw);
  }
  const slot = $('#slot'), wake = () => { if (!raf) { asleep = false; then = 0; raf = requestAnimationFrame(draw); } };

  const place = e => ({ x: e.clientX, y: e.clientY - stage.getBoundingClientRect().top });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && phase !== 'live') return; const p = place(e); if (performance.now() - mouse.last > 1400) { brush.x = p.x; brush.y = p.y; } mouse.x = p.x; mouse.y = p.y; mouse.last = performance.now(); }, { passive: true });
  stage.addEventListener('pointerdown', e => { if (phase === 'live' && !e.target.closest('a, button')) { const p = place(e); ring(p.x, p.y, 1, 40, 3.6); } }, { passive: true });
  addEventListener('landed', () => { const s = slot.getBoundingClientRect(); if (scrollY < innerHeight * .5) { ring(s.left + s.width / 2, s.bottom - stage.getBoundingClientRect().top, 1, 46, 5); nextRing = performance.now() + 7000; } });
  addEventListener('scroll', () => { if (asleep && !window.TRIP?.live) wake(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); }).observe(stage);

  Promise.race([document.fonts.load('900 100px Anybody', 'DARE'), new Promise(r => setTimeout(r, 1200))]).then(() => {
    if (opening && scrollY > innerHeight * .15) { phase = 'live'; arrive(); }
    clearTimeout(window.OPENING);                      // this file is running, so it ends the opening itself, even if the tab was in the background
    measure(); walker.x = brush.x = W / 2; walker.y = brush.y = H * .4;
    let wait = 0; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(measure, 160); }).observe(stage);
    wake();
  });
  if (stays) window.WALL = { touch: (x, y, power, size) => touch(x, y - stage.getBoundingClientRect().top, power, size) };
})();
