/* The event timeline, the 2027 lineup and past speakers. The first two are sideways sections: each sticks to the screen while the page scroll moves its row sideways.
   With reduced motion, or on a very short screen, the row is a normal swipeable list. */
(() => {
  const S = window.SITE;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger;
  const NS = 'http://www.w3.org/2000/svg';
  const INSTAGRAM = 'https://www.instagram.com/ecellnitt/';

  $$('[data-tba]').forEach(el => { el.hidden = S[el.dataset.tba].length > 0; });

  /* ---------- Timeline stops ---------- */
  const at = n => new Date(+new Date(S.event.start) + n * 864e5);
  const ist = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const url = /^https:\/\/(?:[a-z0-9-]+\.)?unstop\.com\//i.test(S.event.registerUrl) ? S.event.registerUrl : '';
  // The road to 2027. Until this year's events are confirmed it starts from last year's real ones.
  const stops = [], planned = S.events.length > 0, old = S.lastYear;
  if (!planned && old) {
    stops.push({ big: old.big, name: old.name, about: old.about });
    old.events.forEach(e => stops.push({ box: true, pic: e.pic, top: e.kind, tag: old.big, name: e.name, about: e.about, e }));
  }
  [1, 2].forEach(day => {
    const d = at(day - 1);
    stops.push({ big: ist(d, { day: 'numeric' }) + ' ' + ist(d, { month: 'short' }), name: 'Day ' + (day === 1 ? 'one' : 'two'), about: ist(d, { weekday: 'long' }) });
    S.events.filter(e => e.day === day).forEach(e => stops.push({ box: true, pic: e.pic, top: e.time, name: e.name, about: e.about, e }));
  });
  stops.push({ big: 'Join', name: 'Registration', about: url ? 'Open now on Unstop.' : 'Opening soon on Unstop.' });
  let side = 0;
  $('#road').innerHTML = stops.map(s => {
    if (!s.box) { side = 0; return `<li class="stop"><b class="big">${esc(s.big)}</b><i class="pin"></i><div class="under"><h3>${esc(s.name)}</h3><p>${esc(s.about)}</p></div></li>`; }
    return `<li class="evt ${side++ % 2 ? 'low' : 'high'}"><i class="pin"></i><div class="box${s.pic ? ' has-pic' : ''}">${s.pic ? `<div class="shot"><img src="${esc(s.pic)}" alt="" width="1320" height="660" decoding="async"></div>` : ''}<small>${esc(s.top)}${s.tag ? `<span>${esc(s.tag)}</span>` : ''}</small><h3>${esc(s.name)}</h3><p>${esc(s.about)}</p>${s.e.rounds ? `<button class="more" type="button" aria-haspopup="dialog" aria-label="${esc(s.name)}: team size, rounds and more"></button>` : ''}</div></li>`;
  }).join('');

  /* ---------- Speaker cards, one design for everybody ---------- */
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const card = p => `<li class="person"><div class="face">${p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" width="620" height="620">`
    : `<span aria-hidden="true">${esc(initials(p.name))}</span>`}</div><b>${esc(p.name)}</b><p>${esc(p.role)}</p>${p.year ? `<small>E-Summit ${esc(p.year)}</small>` : ''}</li>`;

  /* ---------- Past speakers: the row stays put, arrows or a swipe turn it, and after the last speaker comes the first ---------- */
  const past = $('#past'), COUNT = S.speakers.length;
  // The same row three times. You are always in the middle one, so there is a next speaker on both sides.
  const row = S.speakers.map(p => card(p).replace('<li class="person">', '<li class="person"><div class="leaf">').replace(/<\/li>$/, '</div></li>')).join(''), copy = row.replaceAll('<li class="person"', '<li class="person" aria-hidden="true"');
  past.innerHTML = copy + row + copy;
  const people = $$('.person', past), leaves = $$('.leaf', past);           // the leaf turns, never the card itself: rows snap to the cards
  const pitch = () => people[1].offsetLeft - people[0].offsetLeft;
  const shown = () => Math.max(1, Math.round((past.clientWidth - parseFloat(getComputedStyle(past).paddingLeft)) / pitch() - .3));
  let at0 = COUNT, held = false, rest = 0, wide = 0, sent = -1e9;                    // at0: the speaker at the left edge, or on the way there
  const jump = i => past.scrollTo({ left: i * pitch(), behavior: 'instant' });
  function centre() {                                                   // back into the middle row; it looks the same, so nobody sees it
    const w = pitch(), i = past.scrollLeft / w, by = i < COUNT * .4 ? COUNT : i > COUNT * 1.6 ? -COUNT : 0;
    if (by) { past.scrollTo({ left: past.scrollLeft + by * w, behavior: 'instant' }); at0 += by; }
  }
  function turn() {
    if (calm) return;
    const x = past.scrollLeft, w = pitch(), n = shown();
    leaves.forEach((p, i) => {                     // cards swing in like doors as they reach the edge
      const at = i - x / w, over = at < 0 ? at : Math.max(0, at - (n - 1)), d = Math.max(-1.4, Math.min(1.4, over));
      p.style.transformOrigin = d < 0 ? '100% 50%' : '0 50%';
      p.style.transform = Math.abs(d) > .002 ? `perspective(1100px) rotateY(${-d * 52}deg) scale(${1 - Math.abs(d) * .06})` : '';
    });
  }
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (held) return; const i = past.scrollLeft / pitch(); if (Math.abs(i - at0) > .05 && performance.now() - sent < 1200) return settle(); at0 = Math.round(i); centre(); }, 140); };
  const go = dir => {
    if (Math.abs(past.scrollLeft / pitch() - at0) > .05) jump(at0);       // tapped again before the last turn ended: finish that one first
    centre();
    at0 += dir * shown(); sent = performance.now();
    past.scrollTo({ left: at0 * pitch(), behavior: calm ? 'instant' : 'smooth' });
  };
  $('#past-prev').onclick = () => go(-1); $('#past-next').onclick = () => go(1);
  past.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
  past.addEventListener('scroll', () => { turn(); settle(); }, { passive: true });
  past.addEventListener('touchstart', () => { held = true; sent = -1e9; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(t => past.addEventListener(t, () => { held = false; settle(); }, { passive: true }));
  new ResizeObserver(() => { if (past.clientWidth !== wide) { wide = past.clientWidth; jump(at0); } turn(); }).observe(past);
  // Load every photo a little before the row is reached, so none is missing when it loops
  new IntersectionObserver((e, me) => { if (e[0].isIntersecting) { me.disconnect(); $$('img', past).forEach(i => { i.loading = 'eager'; }); } }, { rootMargin: '900px 0px' }).observe(past);

  /* ---------- 2027 lineup: a hall of pillars that hides the speakers (js/arcade.js), until there are names ---------- */
  const lineup = $('#lectures');
  let hall = null;
  if (S.showLineup === false) {                    // set in content.js
    lineup.remove();
    $$('a[href="#lectures"]').forEach(a => a.remove());
  } else if (S.guests.length) $('#lineup').innerHTML = S.guests.map(card).join('');
  else {
    lineup.classList.add('arcade');
    $('#lineup').innerHTML = `<li class="hall" aria-hidden="true"></li><li class="follow"><h3>They’re already talking.<br>Names soon.</h3><a class="btn" href="${INSTAGRAM}" target="_blank" rel="noopener">Follow @ecellnitt</a></li>`;
    const canvas = document.createElement('canvas');
    canvas.className = 'hall-view'; canvas.setAttribute('aria-hidden', 'true');
    hall = { ...Arcade.create(canvas), canvas, li: $('.hall', lineup), head: $('.run-head', lineup), pin: $('.run-pin', lineup) };
  }

  /* ---------- The flight path that joins the stops ---------- */
  const road = $('#road'), pins = $$('.pin', road), stopEls = $$('.stop, .evt', road);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'road-path'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path class="road-ghost"/><path class="road-trail"/>';
  const ship = $('#flight .craft').cloneNode(true);
  ship.setAttribute('class', 'road-ship');
  svg.append(ship);
  const holder = document.createElement('li');
  holder.className = 'road-holder'; holder.setAttribute('aria-hidden', 'true'); holder.append(svg);
  road.append(holder);
  const ghost = $('.road-ghost', svg), trail = $('.road-trail', svg);
  let samples = [], length = 0, pinX = [];

  function drawRoad() {
    const o = road.getBoundingClientRect(), w = road.offsetWidth;
    const pts = pins.map(p => { const r = p.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; });
    pinX = pts.map(p => p[0]);
    const all = [[-innerWidth * .3, pts[0][1] + 26], ...pts, [w + innerWidth * .3, pts[pts.length - 1][1] - 40]];
    let d = `M${all[0]}`;
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1], b = all[i], mid = (a[0] + b[0]) / 2;
      d += `C${mid},${a[1]} ${mid},${b[1]} ${b}`;
    }
    ghost.setAttribute('d', d); trail.setAttribute('d', d);
    length = trail.getTotalLength();
    trail.style.strokeDasharray = `${length} ${length}`;
    samples = Array.from({ length: 241 }, (_, i) => { const l = length * i / 240, p = trail.getPointAtLength(l); return [p.x, p.y, l]; });
  }
  function fly(x) {
    if (!samples.length) return;
    let i = samples.findIndex(s => s[0] >= x);
    i = Math.max(1, i < 0 ? samples.length - 1 : i);
    const a = samples[i - 1], b = samples[i], t = Math.min(1, (x - a[0]) / (b[0] - a[0] || 1));
    const y = a[1] + (b[1] - a[1]) * t;
    const c = samples[Math.max(0, i - 4)], e = samples[Math.min(samples.length - 1, i + 3)];
    ship.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(e[1] - c[1], e[0] - c[0]) * 180 / Math.PI}) scale(${innerWidth < 760 ? 1 : 1.7})`);
    trail.style.strokeDashoffset = length - (a[2] + (b[2] - a[2]) * t);
    stopEls.forEach((s, n) => s.classList.toggle('on', x >= pinX[n] - 4));
  }

  /* ---------- Pinning ---------- */
  const runs = $$('.run').map(el => ({ el, view: $('.run-view', el), track: $('.run-track', el), travel: 0, x: 0 }));

  // The hall fills the screen beside the heading, or below it on a phone
  function placeHall(pin) {
    const w = lineup.clientWidth, bar = parseFloat(getComputedStyle($('.run-pin')).getPropertyValue('--bar-height')) || 66;
    if (!pin) {
      const F = 210, wide = Math.round(Arcade.REACH * F * Arcade.PILLARS);
      hall.li.append(hall.canvas); hall.li.style.width = wide + 'px';
      hall.resize(wide, 420, { x0: Arcade.HALF * F, y0: 98, F });
      return hall.still();
    }
    const phone = w < 761, top = phone ? hall.head.offsetTop + hall.head.offsetHeight + 18 : $('.bar')?.offsetHeight || bar;
    const h = innerHeight, F = Math.min((h - top) / 2.02, w * .74), step = Arcade.REACH * F;
    const x0 = phone ? w * .5 : w * .43 + Arcade.HALF * F;
    hall.pin.prepend(hall.canvas); hall.canvas.style.top = (phone ? top : 0) + 'px';
    hall.li.style.width = x0 + step * (Arcade.PILLARS - 1) + F * .72 + 'px';
    hall.resize(w, phone ? h - top : h, { x0, y0: (phone ? 0 : top) + F * .47, F });
    hall.phone = phone; hall.stop = x0 + step - w / 2;
  }

  function measure() {
    const pin = !calm && innerHeight >= 520;
    document.documentElement.classList.toggle('sideways', pin);
    if (hall) placeHall(pin);
    runs.forEach(r => {
      r.hold = pin && hall && r.el === lineup ? innerHeight * .7 : 0;      // the row waits here while the colours swap
      r.travel = pin ? Math.max(0, r.track.offsetWidth - r.el.clientWidth) : 0;
      r.pace = r.hold ? .62 : 1;                                         // scroll needed for each pixel of movement
      r.el.style.height = pin ? `calc(100svh + ${r.travel * r.pace + r.hold}px)` : '';
      if (pin) r.view.removeAttribute('tabindex'); else { r.view.tabIndex = 0; r.view.scrollLeft = 0; }
    });
    drawRoad();
    if (!pin) fly(road.offsetWidth);
  }
  measure();
  if (calm) {
    document.fonts.ready.then(measure);
    addEventListener('resize', measure);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.addEventListener('refreshInit', measure);
  runs.forEach(r => {
    const state = { p: 0 };
    const move = () => {
      const go = (r.travel * r.pace + r.hold) * state.p, wait = r.hold ? gsap.utils.clamp(0, r.hold, go - hall.stop * r.pace) : 0;
      r.x = (go - wait) / r.pace;
      gsap.set(r.track, { x: -r.x });
      if (r.hold) {
        hall.state.x = r.x; hall.state.flip = wait / r.hold;
        gsap.set(hall.head, { x: hall.phone ? 0 : -r.x });
      }
      if (r.travel && r.track === road) fly(r.x + r.el.clientWidth * (.8 * state.p));
    };
    gsap.to(state, { p: 1, ease: 'none', onUpdate: move,
      scrollTrigger: { trigger: r.el, start: 'top top', end: 'bottom bottom', scrub: .35, onRefresh: move } });
    // The row is already drifting in before the section locks, so there is no hard stop
    if (!(hall && r.el === lineup)) gsap.fromTo(r.view, { x: () => document.documentElement.classList.contains('sideways') ? innerWidth * .22 : 0 }, { x: 0, ease: 'power1.out',
      scrollTrigger: { trigger: r.el, start: 'top 85%', end: 'top top', scrub: .35, invalidateOnRefresh: true } });
  });

  /* ---------- The hall only draws while it is on screen ---------- */
  if (hall) {
    let on = false, last = 0;
    const tick = t => {
      if (!on) return;
      if (document.documentElement.classList.contains('sideways')) hall.step(t / 1000, Math.min(.05, (t - last) / 1000));
      last = t; requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }, { rootMargin: '10%' }).observe(lineup);
    lineup.addEventListener('pointermove', e => { const b = hall.canvas.getBoundingClientRect(); Object.assign(hall.mouse, { x: e.clientX - b.left, y: e.clientY - b.top, seen: e.pointerType === 'mouse' }); });
    lineup.addEventListener('pointerleave', () => { hall.mouse.seen = false; });
  }
})();
