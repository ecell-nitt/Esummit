/* ALTERITY in the About section: seven letters are alike and one is different.
   The odd one follows the mouse, and the scroll when there is no mouse on the word.
   The word always fills its line: as one letter widens, the others give way. */
(() => {
  const word = document.querySelector('#odd');
  if (!word) return;
  const letters = [...word.children], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WIDE = 150, KEYS = [50, 100, 150];
  let table = [], size = 1, room = 0, at = 3, goal = 3, mouse = null, seen = false, frame = 0;

  // How wide each letter is, in em, at three widths of the font
  function measure() {
    size = parseFloat(getComputedStyle(word).fontSize); room = word.clientWidth;
    const rows = KEYS.map(k => { letters.forEach(l => { l.style.fontStretch = k + '%'; }); return letters.map(l => l.getBoundingClientRect().width / size); });
    table = letters.map((_, i) => rows.map(r => r[i]));
    paint();
  }
  const wide = (i, k) => k < 100 ? table[i][0] + (table[i][1] - table[i][0]) * (k - 50) / 50 : table[i][1] + (table[i][2] - table[i][1]) * (k - 100) / 50;
  function paint() {
    const odd = letters.map((_, i) => { const d = Math.max(0, 1 - Math.abs(i - at)); return d * d * (3 - 2 * d); });
    let lo = 50, hi = WIDE;                                    // the width the other letters need so that the word fits exactly
    for (let n = 0; n < 14; n++) {
      const k = (lo + hi) / 2, sum = odd.reduce((s, o, i) => s + wide(i, k + (WIDE - k) * o), 0) * size;
      if (sum > room) hi = k; else lo = k;
    }
    letters.forEach((l, i) => {
      l.style.fontStretch = (lo + (WIDE - lo) * odd[i]).toFixed(1) + '%';
      l.style.color = `color-mix(in srgb, var(--acid) ${Math.round(odd[i] * 100)}%, var(--ivory))`;
    });
  }
  function aim() {
    if (mouse !== null) { goal = mouse; return; }
    const r = word.getBoundingClientRect(), k = (innerHeight * .92 - r.top) / (innerHeight * .8);
    goal = Math.round(Math.min(1, Math.max(0, k)) * 7);        // rests on a letter, never between two
  }
  function step() {
    frame = 0; aim();
    const d = goal - at;
    if (Math.abs(d) < .004) { if (at !== goal) { at = goal; paint(); } return; }
    at += d * .16; paint(); wake();
  }
  const wake = () => { if (seen && !frame) frame = requestAnimationFrame(step); };

  (document.fonts ? document.fonts.load('900 100px Anybody', 'ALTERITY').then(() => document.fonts.ready) : Promise.resolve()).then(() => {
    measure();
    let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; measure(); } });
    word.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const i = letters.findIndex(l => e.clientX < l.getBoundingClientRect().right);
      mouse = i < 0 ? 7 : i;
      if (calm) { at = mouse; paint(); } else wake();
    });
    word.addEventListener('pointerleave', () => { mouse = null; if (!calm) wake(); });
    if (calm) return;
    new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(word);
    addEventListener('scroll', wake, { passive: true });
  });
})();
