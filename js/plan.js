/* Plan your visit: calendar buttons, and a map made of the same little bulbs as the ’27 in the 3D flight. */
(() => {
  const S = window.SITE, $$ = q => [...document.querySelectorAll(q)];

  /* ---------- Calendar: whole days, so it stays right whatever the opening time is ---------- */
  const day = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d).replaceAll('-', '');
  const from = day(new Date(S.event.start)), to = day(new Date(+new Date(S.event.end) + 864e5));
  const name = 'E-Summit ’27, NIT Trichy', place = 'NIT Trichy, Tiruchirappalli, Tamil Nadu 620015', site = 'https://esummit.e-cellnitt.org/';
  const google = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: name, dates: `${from}/${to}`, location: place, details: 'Dare to be different. ' + site });
  $$('[data-cal="google"]').forEach(a => { a.href = google; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-cal="ics"]').forEach(b => {
    b.onclick = () => {
      const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//E-Cell NIT Trichy//E-Summit 27//EN', 'BEGIN:VEVENT', 'UID:esummit27@e-cellnitt.org',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + from, 'DTEND;VALUE=DATE:' + to,
        'SUMMARY:' + name.replace(/,/g, '\\,'), 'LOCATION:' + place.replace(/,/g, '\\,'), 'URL:' + site, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'e-summit-27.ics';
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
  });

  /* ---------- The map of lights ---------- */
  const COLS = 44, ROWS = 27, holder = document.querySelector('#lights'), canvas = holder.querySelector('canvas'), ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Every road is a walk over the grid: straight or diagonal steps between these corners
  const walk = pts => pts.slice(1).reduce((cells, [x, y]) => {
    let [cx, cy] = cells[cells.length - 1];
    while (cx !== x || cy !== y) { cx += Math.sign(x - cx); cy += Math.sign(y - cy); cells.push([cx, cy]); }
    return cells;
  }, [pts[0]]);
  const WAYS = {
    train: { into: walk([[0, 3], [7, 10]]), road: walk([[7, 10], [12, 10], [17, 15], [28, 15], [30, 17], [34, 17]]) },
    air:   { into: walk([[0, 23], [14, 23]]).filter((_, i) => i % 2 === 0), road: walk([[14, 23], [24, 23], [30, 17], [34, 17]]) },
    bus:   { into: walk([[0, 15], [7, 15]]), road: walk([[7, 15], [28, 15], [30, 17], [34, 17]]) }
  };
  const key = (x, y) => y * COLS + x, roads = new Set(), water = new Set();
  [...Object.values(WAYS).map(w => w.road), walk([[34, 17], [43, 17]])].flat().forEach(([x, y]) => roads.add(key(x, y)));
  for (let x = 0; x < COLS; x++) { const y = 4 + Math.round(1.3 * Math.sin(x * .3 + .6)); water.add(key(x, y)); water.add(key(x, y + 1)); }
  Object.values(WAYS).forEach(w => { w.all = [...w.into, ...w.road]; w.order = new Map(w.all.map(([x, y], i) => [key(x, y), i])); });

  let way = 'train', began = 0, seen = false, frame = 0, step = 10, ratio = 1;
  const SPEED = 26;                                  // bulbs per second
  function size() {
    ratio = Math.min(2, devicePixelRatio || 1);
    step = holder.clientWidth / COLS;
    canvas.width = Math.round(holder.clientWidth * ratio); canvas.height = Math.round(step * ROWS * ratio);
    draw(performance.now());
  }
  function draw(now) {
    const w = WAYS[way], n = w.all.length, t = (now - began) / 1000, head = calm ? n : t * SPEED, there = head >= n;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, holder.clientWidth, step * ROWS);
    const r = step * .27;
    const groups = { off: [], sea: [], road: [], lit: [], hot: [] };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = key(x, y), i = w.order.get(k);
      if (i !== undefined && i <= head) {
        const behind = head - i, wave = there && !calm ? ((t * SPEED * .6 - i) % (n + 26)) : 99;
        groups[(!there && behind < 3) || (wave >= 0 && wave < 3) ? 'hot' : 'lit'].push(x, y);
      } else if (roads.has(k)) groups.road.push(x, y);
      else if (water.has(k)) groups.sea.push(x, y);
      else groups.off.push(x, y);
    }
    const dots = (list, colour, size) => {
      ctx.fillStyle = colour; ctx.beginPath();
      for (let i = 0; i < list.length; i += 2) { const cx = (list[i] + .5) * step, cy = (list[i + 1] + .5) * step; ctx.moveTo(cx + size, cy); ctx.arc(cx, cy, size, 0, 6.2832); }
      ctx.fill();
    };
    dots(groups.off, '#2a2e22', r * .8);
    dots(groups.sea, '#4b563a', r * .95);
    dots(groups.road, '#7c8a48', r);
    dots(groups.lit, '#d5fa5124', r * 2.5); dots(groups.lit, '#d5fa51', r * 1.32);
    dots(groups.hot, '#f2b70040', r * 3.6); dots(groups.hot, '#ffe08a', r * 1.6);
    // The campus lights up when the route reaches it
    const cx = 34.5 * step, cy = 17.5 * step, k = there ? 1 : .25, beat = calm ? 1 : 1 + .07 * Math.sin(now / 420);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, step * 5 * beat);
    glow.addColorStop(0, `rgba(242,183,0,${.6 * k})`); glow.addColorStop(1, 'rgba(242,183,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(cx - step * 6, cy - step * 6, step * 12, step * 12);
    ctx.fillStyle = there ? '#F2B700' : '#8a6d14'; ctx.beginPath(); ctx.arc(cx, cy, step * .72, 0, 6.2832); ctx.fill();
    holder.classList.toggle('there', there);
  }
  const run = now => { frame = 0; draw(now); if (seen && !calm) frame = requestAnimationFrame(run); };
  function choose(next) {
    way = next; began = performance.now(); holder.dataset.way = next;
    tabs.forEach(t => { const on = t.dataset.way === next; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.querySelector('#' + t.getAttribute('aria-controls')).hidden = !on; });
    if (calm || !frame) draw(began);
  }
  const tabs = $$('.tabs [role=tab]');
  tabs.forEach((t, i) => {
    t.onclick = () => choose(t.dataset.way);
    t.onkeydown = e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); const next = tabs[(to + tabs.length) % tabs.length]; next.focus(); choose(next.dataset.way);
    };
  });
  holder.dataset.way = way;
  new ResizeObserver(size).observe(holder);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !seen) { seen = true; if (!began || WAYS[way].all.length > (performance.now() - began) / 1000 * SPEED) began = performance.now(); if (!frame) frame = requestAnimationFrame(run); }
    else if (!e.isIntersecting) seen = false;
  }, { threshold: .25 }).observe(holder);
})();
