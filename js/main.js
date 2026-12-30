/* Page behaviour: fills in content.js, runs the countdown, ties motion to scroll. */
(() => {
  const S = window.SITE;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = t => esc(t).replace(/E-(Summit|Cell)( ’\d\d)?|\d{4}–\d\d/g, '<span class="nb">$&</span>');   // keep the names on one line
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const indian = n => Math.round(n).toLocaleString('en-IN');

  /* ---------- Fill the page from content.js ---------- */
  $('#stats').innerHTML = S.reach.map(r =>
    `<li><i class="dot"></i><b data-n="${r.value}" data-x="${esc(r.suffix)}">${indian(r.value)}${esc(r.suffix)}</b><span>${say(r.label)}</span>${r.note ? `<small>${say(r.note)}</small>` : ''}</li>`).join('');

  const third = Math.ceil(S.sponsors.length / 3);
  $('#rings').innerHTML = [0, 1, 2].map(i => {
    const cards = S.sponsors.slice(i * third, (i + 1) * third).map(s =>
      `<li class="sponsor-card"><div class="tile${s.logo ? '' : ' plain'}"${s.tile ? ` style="background:${esc(s.tile)};border-color:${esc(s.tile)}"` : ''}>${s.logo ? `<img src="${esc(s.logo)}" alt="" loading="lazy">` : `<span>${esc(s.name)}</span>`}</div><b>${esc(s.name)}</b><p>${say(s.what)}</p></li>`).join('');
    return `<div class="ring"><div class="ring-track"><ul>${cards}</ul><ul aria-hidden="true">${cards}</ul><ul aria-hidden="true">${cards}</ul></div></div>`;
  }).join('');

  $('#strip').innerHTML = S.photos.map(p =>
    `<li><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" width="800" height="600"></li>`).join('');

  $('#social').innerHTML = S.social.map(s =>
    `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><b>${esc(s.count || 'Watch')}</b><strong>${s.count ? `${esc(s.unit)} on ` : 'us on '}${esc(s.name)}</strong><span>${esc(s.handle)}</span></a></li>`).join('');

  const registerUrl = S.event.registerUrl && /^https:\/\/(?:[a-z0-9-]+\.)?unstop\.com\//i.test(S.event.registerUrl) ? S.event.registerUrl : '';
  $$('[data-register]').forEach(a => {
    a.href = registerUrl || '#registration-options';
    if (registerUrl) { a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => {
      const dialog = $('#registration-dialog');
      if (dialog && typeof dialog.showModal === 'function') {
        e.preventDefault();
        dialog.showModal();
      }
    });
  });
  if (registerUrl) $('[data-registration-status]').textContent = 'Registration is open on Unstop.';

  /* ---------- Dates and countdown ---------- */
  const start = S.event.start ? new Date(S.event.start) : null;
  const end = S.event.end ? new Date(S.event.end) : start;
  const ist = (d, o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(d);
  const when = $('[data-when]'), mini = $('#mini'), units = $$('[data-u]');

  if (start) {
    const d1 = ist(start, { day: 'numeric' }), d2 = ist(end, { day: 'numeric' });
    const m1 = ist(start, { month: 'long' }), m2 = ist(end, { month: 'long' }), y = ist(start, { year: 'numeric' });
    const days = m1 === m2 ? (d1 === d2 ? d1 : `${d1}–${d2}`) : `${d1} ${m1} –`;
    $('.edition').textContent = 'NIT Trichy   /   ' + days + ' ' + (m1 === m2 ? m1 : d2+' '+m2) + ' ' + y;
    $('#bigdate').innerHTML = `<span>${days}</span><span>${m1 === m2 ? m1 : `${d2} ${m2}`}</span><span>${y}</span>`;
    when.textContent = `Lift-off on ${d1} ${m1} ${y}${S.event.tentative ? ' (tentative)' : ''}`;
    $('[data-tent]').hidden = !S.event.tentative;
  } else {
    $('#bigdate').textContent = 'Dates coming soon';
    when.textContent = 'Dates coming soon';
    $('.units').hidden = true;
  }

  const pad = n => String(n).padStart(2, '0');
  const put = (el, txt) => { if (el.dataset.v !== txt) { el.dataset.v = txt; el.innerHTML = [...txt].map(c => `<i>${c}</i>`).join(''); } };

  /* Rolling digits. Each digit is a strip of numbers that the browser itself keeps moving
     (Web Animations), so a busy page or fast scrolling can never delay or skip a second. */
  const reels = [];
  function reel(labels, each, loop) {
    const runs = labels.map((c, k) => ({ c, k })).filter((r, i) => !i || r.c !== labels[i - 1]);
    if (loop && runs.length > 1 && runs[0].c === runs[runs.length - 1].c) runs[0].still = true;
    const cells = [labels[labels.length - 1], ...runs.map(r => r.c)], total = labels.length * each;
    const el = document.createElement('i'), strip = document.createElement('em');
    strip.innerHTML = cells.map(c => `<em>${c}</em>`).join('');
    el.append(strip);
    const y = n => `translateY(${-100 * n / cells.length}%)`, roll = Math.min(520, each * .52);
    const frames = [];
    runs.forEach((r, n) => {
      const t = r.k * each;
      frames.push({ offset: t / total, transform: y(r.still ? n + 1 : n), easing: 'cubic-bezier(.45,0,.15,1)' }, { offset: (t + roll) / total, transform: y(n + 1) });
    });
    frames.push({ offset: 1, transform: y(runs.length) });
    const a = strip.animate(frames, { duration: total, iterations: loop ? Infinity : 1, fill: 'both' });
    reels.push({ a, total, at: left => (total - left % total) % total });
    return el;
  }
  function sync(left) {
    reels.forEach(r => { const t = r.at(left), d = Math.abs((r.a.currentTime ?? 0) % r.total - t); if (Math.min(d, r.total - d) > 60) r.a.currentTime = t; });
  }
  const down = n => Array.from({ length: n }, (_, i) => n - 1 - i);
  const rolling = start && start > Date.now() && !calm && !!Element.prototype.animate;
  if (rolling) {
    const days = Math.floor((start - Date.now()) / 864e5) + 1, wide = Math.max(2, String(days - 1).length);
    const digit = (n, i, w = 2) => String(n).padStart(w, '0')[i];
    const plan = {
      d: Array.from({ length: wide }, (_, i) => reel(down(days).map(n => digit(n, i, wide)), 864e5, false)),
      h: [0, 1].map(i => reel(down(24).map(n => digit(n, i)), 36e5, true)),
      m: [reel(down(6), 6e5, true), reel(down(10), 6e4, true)],
      s: [reel(down(6), 1e4, true), reel(down(10), 1e3, true)]
    };
    units.forEach(u => { u.replaceChildren(...plan[u.dataset.u]); u.classList.add('rolling'); u.setAttribute('aria-hidden', 'true'); });
    sync(start - Date.now());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(start - Date.now()); });
  }

  let shown = '', spoken = '';
  function tick() {
    if (!start) return;
    const now = Date.now(), left = start - now;
    if (left <= 0) {
      const live = now < +end;
      when.textContent = live ? 'E-Summit ’27 is on right now' : 'E-Summit ’27 has wrapped';
      mini.textContent = live ? 'On now' : '';
      $('.units').hidden = true;
      return;
    }
    const s = Math.floor(left / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    if (rolling) sync(left); else units.forEach(u => put(u, pad(v[u.dataset.u])));
    const say = `${v.d} days, ${v.h} hours and ${v.m} minutes to E-Summit ’27`;
    if (say !== spoken) $('#clock').setAttribute('aria-label', spoken = say);
    const m = v.d ? `${v.d} ${v.d === 1 ? 'day' : 'days'}<i> to go</i>` : `${pad(v.h)}:${pad(v.m)}:${pad(v.s)}`;
    if (m !== shown) mini.innerHTML = shown = m;
    setTimeout(tick, left % 1000 + 15);          // just after the next second begins
  }
  tick();

  /* ---------- Menu, nav colour, picture strip ---------- */
  const nav = $('#nav'), burger = $('#burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; if (lenis) open ? lenis.stop() : lenis.start(); };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  const toned = $$('[data-tone]');
  function tone() {
    const y = 40;
    let t = 'yellow';
    for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) t = s.dataset.tone; }
    const hero = toned[0].getBoundingClientRect();
    const h = innerHeight, past = hero.bottom < h * 1.02;
    if (t === 'yellow' && hero.bottom > y && past) t = 'white';
    nav.dataset.tone = t;
    nav.classList.toggle('stuck', past);
  }

  const strip = $('#strip');
  const step = dir => {
    const w = strip.children[0].offsetWidth + parseFloat(getComputedStyle(strip).columnGap);
    strip.scrollTo({ left: Math.round(strip.scrollLeft / w + dir) * w, behavior: calm ? 'auto' : 'smooth' });
  };
  $('#prev').onclick = () => step(-1);
  $('#next').onclick = () => step(1);
  strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });

  /* ---------- Flight path through the reach numbers ---------- */
  const flight = $('#flight'), ghost = $('.ghost'), trail = $('.trail'), craft = $('.craft');
  const stops = $$('#stats li');
  let len = 0, progress = 0;
  function plot() {
    const o = flight.getBoundingClientRect(), wide = innerWidth > 760;
    const p = $$('.dot').map(d => {
      const r = d.getBoundingClientRect();
      return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2];
    });
    if (wide) { p.unshift([-innerWidth * .06, o.height]); p.push([p[p.length - 1][0], -flight.offsetTop-45]); }
    else { p.reverse(); p.unshift([p[0][0], o.height - 4]); }
    let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, t = 1 / 6;
      const exitX = Math.min(b[0] + (c[0] - a[0]) * t, c[0]);
      const enterY = Math.max(c[1] - (e[1] - b[1]) * t, c[1]);
      d += wide ? `C${exitX},${b[1] + (c[1] - a[1]) * t} ${c[0] - (e[0] - b[0]) * t},${enterY} ${c}` : `L${c}`;
      if(i < stops.length){
        trail.setAttribute('d',d);
        stops[wide ? i : stops.length-1-i].dataset.at = trail.getTotalLength();
      }
    }
    ghost.setAttribute('d', d); trail.setAttribute('d', d);
    len = trail.getTotalLength();
    trail.style.strokeDasharray = `${len} ${len}`;
    fly(progress);
  }
  function fly(k) {
    if (!len) return;
    progress = k;
    const at = len * k, a = trail.getPointAtLength(at), b = trail.getPointAtLength(Math.max(0, at - 12));
    const ahead = trail.getPointAtLength(Math.min(len,at+12));
    stops.forEach(stop=>stop.classList.toggle('passed',at+.1 >= +stop.dataset.at));
    trail.style.strokeDashoffset = len - at;
    const ang = Math.atan2(ahead.y - b.y, ahead.x - b.x) * 180 / Math.PI;
    craft.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${ang})${innerWidth <= 760 ? " scale(.55)" : ""}`);
  }

  /* ---------- Scroll motion ---------- */
  let lenis = null;
  window.LAUNCH = { p: 0 };                      // read by launch.js
  window.TRIP = { p: 0, live: false };           // read by voyage.js
  // The 3D flight needs motion, WebGL 2 and room for it; without them the launch goes straight to About
  const trip = !calm && !!window.gsap && innerHeight >= 480 && (() => { try { const c = document.createElement('canvas').getContext('webgl2'); c?.getExtension('WEBGL_lose_context')?.loseContext(); return !!c; } catch (e) { return false; } })();
  document.documentElement.classList.toggle('trip', trip);
  document.fonts.ready.then(() => { plot(); fly(calm ? 1 : 0); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  tone();


  // About starts lower and rises during the launch, so aim for where it will end up
  const lifted = el => el.id === 'about' && window.gsap ? -gsap.getProperty(el, 'y') : 0;
  // With the flight, the Launch button plays the whole film; any scroll or touch takes over
  $('#launch').onclick = () => lenis && document.documentElement.classList.contains('trip')
    ? lenis.scrollTo(TRIP.end(), { duration: 24, easing: t => t })
    : lenis
    ? lenis.scrollTo('#about', { duration: 2.8, offset: lifted($('#about')), easing: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2 })
    : $('#about').scrollIntoView();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (e.defaultPrevented) return;
    const id = a.getAttribute('href'), target = $(id);
    if (nav.classList.contains('open')) menu(false);
    if (!lenis || !target) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.4, offset: id === '#top' ? 0 : lifted(target) });
  }));

  if (calm || !window.gsap) {
    addEventListener('scroll', () => { tone(); }, { passive: true });
    addEventListener('resize', () => { plot(); fly(1); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: .11, prevent: el => el.closest?.('dialog, .nav.open nav') });
  lenis.on('scroll', () => { ScrollTrigger.update(); tone(); });
  window.LENIS = lenis;
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Opening: the title stretches out to its full width
  const word = $('.word');
  const stretch = () => gsap.from(word, { fontStretch: '50%', letterSpacing: '-.05em', duration: 1.1, ease: 'expo.out' });
  if (document.documentElement.classList.contains('crossing')) addEventListener('crossed', stretch, { once: true }); else stretch();

  // The rocket touches down (launch.js) and the letters feel it
  addEventListener('landed', () => {
    gsap.fromTo('.word .l', { x: -innerWidth * .012 }, { x: 0, duration: 1.1, ease: 'elastic.out(1,.35)' });
    gsap.fromTo('.word .r, .word .yr', { x: innerWidth * .012 }, { x: 0, duration: 1.1, ease: 'elastic.out(1,.35)', overwrite: false });
  }, { once: true });

  // Launch
  const isTrip = () => document.documentElement.classList.contains('trip');
  const boost = () => innerHeight * 1.2, flight3d = () => innerHeight * 6.4;       // scroll distances; css/voyage.css matches
  let story;
  function direct() {
    story?.scrollTrigger.kill(); story?.kill(); gsap.set('#about', { clearProps: 'transform' });
    const t = isTrip();
    story = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: () => t ? '+=' + boost() : 'bottom bottom', scrub: .5, invalidateOnRefresh: true, onUpdate: s => { LAUNCH.p = s.progress; } } })
      .to('.word .l', { xPercent: -5, duration: .5, ease: 'power2.in' }, .12)
      .to('.word .r,.word .yr', { x: () => innerWidth * .05, duration: .5, ease: 'power2.in' }, .12)
      .to('.slot svg', { y: () => -innerHeight * 1.3, duration: .5, ease: 'power2.in' }, .1)
      .to('.deck,.edition,.theme-lockup,.form-art', { autoAlpha: 0, y: -30, duration: .16 }, .2)
      .to('.whiteout', { opacity: t ? 1 : .55, duration: t ? .16 : .3 }, t ? .78 : .7);
    if (t) story.to({}, { duration: .1 }, .9);
    else story.fromTo('#about', { y: () => innerHeight * .32 }, { y: 0, duration: .62, ease: 'power1.inOut' }, .3);   // the About section slides up over the smoke
  }
  direct();
  if (trip) {
    const st = ScrollTrigger.create({ trigger: '.hero', start: () => 'top+=' + boost() * .97 + ' top', end: () => '+=' + flight3d(), invalidateOnRefresh: true,
      onUpdate: s => { TRIP.p = s.progress; },
      onToggle: s => { TRIP.p = s.progress; } });
    // It stays drawn a little past its end, while About slides over it
    const view = ScrollTrigger.create({ trigger: '.hero', start: () => 'top+=' + boost() * .97 + ' top', end: 'bottom top', invalidateOnRefresh: true, onToggle: s => { TRIP.live = s.isActive; nav.classList.toggle('flying', s.isActive); TRIP.wake?.(); } });
    TRIP.end = () => st.end + 2;
    TRIP.off = () => { st.kill(); view.kill(); TRIP.live = false; nav.classList.remove('flying'); direct(); ScrollTrigger.refresh(); };
    $('#skip').onclick = () => lenis.scrollTo('#about', { duration: 1.2 });
  }

  // Reach
  ScrollTrigger.create({ trigger: '#reach', start: 'top 75%', end: 'bottom 32%', scrub: .45, animation: gsap.to({ k: 0 }, { k: 1, ease: 'sine.inOut', onUpdate() { fly(this.targets()[0].k); } }) });
  $$('#stats b').forEach(b => {
    const n = +b.dataset.n, o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 88%', once: true }, onUpdate: () => { b.textContent = indian(o.v) + b.dataset.x; } });
  });
  ScrollTrigger.addEventListener('refresh', plot);

  // Rings roll with the scroll, the middle one the other way
  $$('.ring-track').forEach((r, i) => gsap.fromTo(r, { xPercent: i % 2 ? -33 : 0 }, { xPercent: i % 2 ? 0 : -33, ease: 'none', scrollTrigger: { trigger: '#rings', start: 'top bottom', end: 'bottom top', scrub: .4 } }));

  // The rocket flies into the bulb and it lights: the logo, complete
  gsap.timeline({ scrollTrigger: { trigger: '#bulb', start: 'top 85%', end: 'center 66%', scrub: .6 } })
    .from('.bulb .rkt', { y: 260, ease: 'power2.out', duration: 1 }, 0)
    .from('.bulb .smoke', { y: 130, ease: 'power2.out', duration: .8 }, .15)
    .from('.bulb .lit', { opacity: 0, duration: .35 }, .65);
})();
