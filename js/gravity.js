/* "Don't press this" switches gravity off: everything on the screen lets go, floats, bumps into things and can be thrown.
   Pressing again puts every piece back. The physics (vendor/matter.min.js) only loads when somebody presses. */
(() => {
  const dare = document.querySelector('#dare'), button = dare.querySelector('button'), note = dare.querySelector('p'), body = document.body;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) { dare.remove(); return; }

  // Out of the way while you scroll, back when you stop
  let idle = 0;
  // On a phone it only shows where it doesn't cover something to read
  const fits = () => innerWidth > 760 || !!document.elementFromPoint(innerWidth / 2, innerHeight * .6)?.closest('.theme, #speakers, #reach, #dates');
  addEventListener('scroll', () => { if (on) return; dare.classList.add('away'); clearTimeout(idle); idle = setTimeout(() => dare.classList.toggle('away', !fits()), 650); }, { passive: true });

  // Whole things first, then loose text. A piece inside a chosen piece is skipped.
  const PIECES = '.box, .person, .sponsor-card, .strip li, #stats li, .bulb, .lights, .past-nav .arrows, .social li, .units > *, .btn, .brand img, .nav nav a, .mini, .burger, .bit, .odd i, .form-art, .theme-tagline, .edition, .reach canvas, .hall-view, .registration-status, h2:not(.odd), h3, h4, p:not(.theme-name), dt, dd, summary, address, figcaption, .why-list span, .way li, .tabs button, .contact a, .big';
  let on = false, busy = false, engine = null, items = [], walls = [], raf = 0, grab = null, last = 0, split = [], open = [];

  const load = () => window.Matter ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/matter.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });

  // The title breaks into single letters
  function crumble() {
    split = [...document.querySelectorAll('.word .l, .word .yr, .word .r, .theme-name')].filter(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).map(el => {
      const text = el.textContent; el.replaceChildren(...[...text].map(c => { const b = document.createElement('span'); b.className = 'bit'; b.style.display = 'inline-block'; b.textContent = c; return b; }));
      return () => { el.textContent = text; };
    });
  }
  // Where the words really are: a heading's box is wider than its text
  function edge(el) {
    const box = el.getBoundingClientRect();
    if (!el.firstChild || el.matches('.box, .person, .sponsor-card, .lights, .units > *, canvas, svg, img, .btn, .strip li') ) return box;
    const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect();
    return r.width && r.height ? r : box;
  }
  function gather() {
    const got = [], taken = new Set();
    for (const el of document.querySelectorAll(PIECES)) {
      if (el.closest('#dare, dialog, .trip-stage, .sr') || !el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
      let up = el.parentElement, inside = false;
      while (up && up !== body) { if (taken.has(up)) { inside = true; break; } up = up.parentElement; }
      if (inside) continue;
      const r = edge(el);
      if (r.width < 6 || r.height < 6 || r.width > innerWidth * .97 && r.height > innerHeight * .8) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (cx < 0 || cx > innerWidth || cy < 0 || cy > innerHeight) { if (el.matches('.box, .person, .sponsor-card, .strip li')) taken.add(el); continue; }      // a half-hidden card stays whole
      taken.add(el); got.push({ el, r, cx, cy });
      if (got.length >= 80) break;
    }
    return got;
  }

  function off() {
    const M = Matter, W = innerWidth, H = innerHeight, from = button.getBoundingClientRect(), bx = from.left + from.width / 2, by = from.top;
    LENIS.stop(); crumble();
    open = [...document.querySelectorAll('.past-row, .run-view, .ring, .run-pin')].filter(el => el.scrollLeft < 1); open.forEach(el => { el.style.overflow = 'visible'; });    // so nothing is cut off as it leaves its row
    const found = gather();
    engine = M.Engine.create({ enableSleeping: false }); engine.gravity.y = 0; engine.gravity.x = 0;
    const T = 400, wall = (x, y, w, h) => M.Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: 1 });
    walls = [wall(W / 2, -T / 2, W * 3, T), wall(W / 2, H + T / 2, W * 3, T), wall(-T / 2, H / 2, T, H * 3), wall(W + T / 2, H / 2, T, H * 3)];
    const ship = document.querySelector('#slot').getBoundingClientRect();        // the rocket stays put and things bounce off it
    if (ship.bottom > 0 && ship.top < H) walls.push(M.Bodies.circle(ship.left + ship.width / 2, ship.top + ship.height * .55, ship.width * .36, { isStatic: true, restitution: 1 }));
    M.Composite.add(engine.world, walls);
    items = found.map(({ el, r, cx, cy }) => {
      const round = el.matches('.bulb, .form-art'), k = .93, shape = { restitution: .82, friction: .02, frictionAir: .0035, density: .001 };
      const b = round ? M.Bodies.circle(cx, cy, Math.min(r.width, r.height) * .42, shape) : M.Bodies.rectangle(cx, cy, Math.max(8, r.width * k), Math.max(8, r.height * k), shape);
      const box = el.getBoundingClientRect(), moved = getComputedStyle(el).transform !== 'none';
      // Turn round the middle of the words; pieces that already have a transform keep their own centre
      if (!moved && !(el instanceof SVGElement)) el.style.transformOrigin = `${cx - box.left}px ${cy - box.top}px`;
      el.classList.add('floats');
      const s = getComputedStyle(el).translate, had = s === 'none' ? [0, 0] : null;
      return { el, b, cx, cy, r: Math.min(r.width, r.height) / 2, had };
    }).filter(i => i.had || (i.el.classList.remove('floats'), false));
    M.Composite.add(engine.world, items.map(i => i.b));
    items.forEach(i => { const { b, cx, cy } = i;      // the shock wave from the button
      const dx = cx - bx, dy = cy - by, d = Math.max(60, Math.hypot(dx, dy)), p = 3.2 + 900 / (d + 160);
      M.Body.setVelocity(b, { x: dx / d * p + (Math.random() - .5) * 1.6, y: dy / d * p - .8 + (Math.random() - .5) * 1.6 });
      M.Body.setAngularVelocity(b, (Math.random() - .5) * (i.el.matches('.bit, .odd i') ? .11 : .045));
    });
    const ring = document.createElement('i'); ring.className = 'shock'; ring.style.left = bx + 'px'; ring.style.top = by + 'px'; body.append(ring); setTimeout(() => ring.remove(), 900);
    last = performance.now(); raf = requestAnimationFrame(step);
  }
  function step(now) {
    const M = Matter; let dt = Math.min(34, now - last); last = now;
    M.Engine.update(engine, dt / 2); M.Engine.update(engine, dt / 2);
    for (const i of items) {
      const b = i.b, v = b.speed;
      if (v < .35) M.Body.setVelocity(b, { x: b.velocity.x * 1.03 + (Math.random() - .5) * .04, y: b.velocity.y * 1.03 + (Math.random() - .5) * .04 });   // nothing ever quite stops
      if (v > 42) M.Body.setSpeed(b, 42);
      if (b.position.x < -60 || b.position.x > innerWidth + 60 || b.position.y < -60 || b.position.y > innerHeight + 60) M.Body.setPosition(b, { x: Math.min(innerWidth - 40, Math.max(40, b.position.x)), y: Math.min(innerHeight - 40, Math.max(40, b.position.y)) });
      if (v > 1.2 && window.WALL) WALL.touch(b.position.x, b.position.y, Math.min(.8, v / 9), Math.min(5, 1.6 + i.r / 26));      // moving things light the bulbs behind them
      place(i, b.position.x - i.cx, b.position.y - i.cy, b.angle);
    }
    raf = requestAnimationFrame(step);
  }
  const place = (i, x, y, a) => { i.x = x; i.y = y; i.a = a; i.el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; i.el.style.rotate = a.toFixed(4) + 'rad'; };

  function back() {
    cancelAnimationFrame(raf); drop();
    const start = performance.now(), from = items.map(i => { let a = i.a % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; return [i.x, i.y, a, Math.random() * 160]; });
    const ease = k => 1 - Math.pow(1 - k, 4) * Math.cos(k * 5);
    const home = now => {
      let left = false;
      items.forEach((i, n) => { const [x, y, a, wait] = from[n], k = Math.min(1, Math.max(0, (now - start - wait) / 950)), m = 1 - ease(k); if (k < 1) left = true; place(i, x * m, y * m, a * m); });
      if (left) { requestAnimationFrame(home); return; }
      items.forEach(i => { i.el.classList.remove('floats'); ['translate', 'rotate', 'transform-origin'].forEach(p => i.el.style.removeProperty(p)); });
      open.forEach(el => el.style.removeProperty('overflow'));
      split.forEach(f => f()); split = []; items = []; Matter.Engine.clear(engine); engine = null;
      body.classList.remove('weightless'); document.documentElement.classList.remove('weightless'); LENIS.start(); busy = false; note.textContent = '';
    };
    requestAnimationFrame(home);
  }

  /* ---------- Grab and throw ---------- */
  const point = e => ({ x: e.clientX, y: e.clientY });
  function drop() { if (grab) { Matter.Composite.remove(engine.world, grab.c); grab.b.frictionAir = .0035; grab = null; } }
  addEventListener('pointerdown', e => {
    if (!on || !engine || e.target.closest('#dare')) return;
    e.preventDefault(); const M = Matter, p = point(e), b = M.Query.point(items.map(i => i.b), p).pop();
    if (!b) { items.forEach(({ b }) => { const dx = b.position.x - p.x, dy = b.position.y - p.y, d = Math.max(50, Math.hypot(dx, dy)); if (d < 420) M.Body.setVelocity(b, { x: b.velocity.x + dx / d * 1500 / (d + 60), y: b.velocity.y + dy / d * 1500 / (d + 60) }); }); return; }   // empty space: a small push
    const c = M.Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, length: 0, stiffness: .16, damping: .08 });
    b.frictionAir = .03; grab = { b, c }; M.Composite.add(engine.world, c);
  }, true);
  addEventListener('pointermove', e => { if (grab) grab.c.pointA = point(e); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => grab && drop()));
  addEventListener('click', e => { if ((on || busy) && !e.target.closest?.('#dare')) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('touchmove', e => { if (on) e.preventDefault(); }, { passive: false });
  addEventListener('resize', () => { if (on && !busy) press(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && on && !busy) press(); });

  async function press() {
    if (busy) return;
    busy = true;
    if (on) { on = false; button.textContent = 'Don’t press this'; note.textContent = ''; back(); return; }
    try { await load(); } catch (e) { busy = false; return; }
    on = true; body.classList.add('weightless'); document.documentElement.classList.add('weightless');
    button.textContent = 'Put it all back'; note.textContent = 'You had one job. Now throw something.';
    off(); busy = false;
  }
  button.onclick = press;
})();
