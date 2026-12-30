/* The opening: a dark wall of small light bulbs, the ones from E-Cell's logo. One bulb lights, the light spreads,
   the bulbs write "Dare to be different", a last ring sweeps out and the page arrives. Then the wall is gone for good.
   How bright each bulb is gets worked out here; one WebGL2 shader draws them all. */
(() => {
  const root = document.documentElement, stage = document.querySelector('.stage');
  const opening = root.classList.contains('crossing');
  const arrive = () => { root.classList.remove('crossing', 'arriving'); dispatchEvent(new Event('crossed')); };
  if (!opening) return;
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

  let W = 1, H = 1, cell = 16, cols = 1, rows = 1, ox = 0, oy = 0, ratio = 1;
  let heat = new Float32Array(1), cool = heat, words = heat, bytes = new Uint8Array(1);
  function measure() {
    const o = stage.getBoundingClientRect(); W = o.width; H = o.height; if (!W || !H) return;
    cell = W < 760 ? Math.max(8, W / 46) : Math.max(15, Math.min(W / 88, H / 46));
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell); ox = (W - cols * cell) / 2; oy = (H - rows * cell) / 2;
    ratio = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const n = cols * rows; heat = new Float32Array(n); bytes = new Uint8Array(n); words = new Float32Array(n);
    cool = Float32Array.from({ length: n }, () => .95 + Math.random() * 1.7);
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
  let phase = 'dark', ready = document.readyState !== 'loading', began = 0, first = 0, then = 0, spread = 0;
  document.addEventListener('DOMContentLoaded', () => { ready = true; });

  function draw(now) {
    if (phase === 'gone') { canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    const dt = Math.min(.05, (now - (then || now)) / 1000), t = now / 1000;
    then = now; first ||= now;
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
        phase = 'leaving'; ring(W / 2, H / 2, 1, 62, 6); canvas.classList.add('leaving'); setTimeout(() => { phase = 'gone'; }, 750);
        root.classList.remove('crossing'); root.classList.add('arriving'); dispatchEvent(new Event('crossed')); setTimeout(() => root.classList.remove('arriving'), 420);
      }
    }
    for (let w = waves.length - 1; w >= 0; w--) {
      const q = waves[w]; q.r += q.speed * dt; const fade = q.power * Math.max(0, 1 - q.r / (Math.hypot(cols, rows) * 1.02));
      if (fade <= .02) { waves.splice(w, 1); continue; }
      for (let y = 0, i = 0; y < rows; y++) { const dy = y + .5 - q.y; if (Math.abs(dy) > q.r + q.width) { i += cols; continue; } for (let x = 0; x < cols; x++, i++) { const e = Math.abs(Math.hypot(x + .5 - q.x, dy) - q.r) / q.width; if (e < 1) { const v = fade * (1 - e); if (v > heat[i]) heat[i] = v; } } }
    }
    for (let i = 0; i < n; i++) bytes[i] = Math.min(255, heat[i] * 255);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.uniform2f(U.grid, cols, rows); gl.uniform2f(U.shift, ox * ratio, oy * ratio); gl.uniform1f(U.cell, cell * ratio); gl.uniform1f(U.high, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(draw);
  }
  Promise.race([document.fonts.load('900 100px Anybody', 'DARE'), new Promise(r => setTimeout(r, 1200))]).then(() => {
    if (scrollY > innerHeight * .15) { arrive(); canvas.remove(); return; }
    measure(); addEventListener('resize', () => { if (canvas.isConnected) measure(); });
    requestAnimationFrame(draw);
  });
})();
