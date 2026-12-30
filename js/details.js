/* Tapping an event card opens its details. The words come from content.js. */
(() => {
  const S = window.SITE, box = document.querySelector('#event-dialog'), $ = q => box.querySelector(q);
  if (!box?.showModal) { document.querySelectorAll('#road .more').forEach(b => b.remove()); return; }
  const old = !S.events.length, list = (old ? S.lastYear.events : [...S.events].sort((a, b) => a.day - b.day)).filter(e => e.rounds);
  const put = (parent, tag, text) => { const el = document.createElement(tag); el.textContent = text; parent.append(el); return el; };
  let at = 0;

  function fill(i) {
    at = (i + list.length) % list.length;
    const e = list[at], img = $('.ev-pic img');
    if (e.pic) img.src = e.pic;
    img.hidden = !e.pic;
    $('.ev-kind').textContent = e.kind || e.time || '';
    $('#ev-name').textContent = e.name;
    $('.ev-what').textContent = e.what || e.about;
    $('.ev-facts').replaceChildren();
    [['Team', e.team], ['Where', e.where], ['Prizes', e.prize], ['Judged on', e.judged]].forEach(([k, v]) => { if (v) { const d = put($('.ev-facts'), 'div', ''); put(d, 'dt', k); put(d, 'dd', v); } });
    $('.ev-rounds').replaceChildren();
    e.rounds.forEach(r => put($('.ev-rounds'), 'li', r));
    $('.ev-body h3').textContent = old ? 'How it worked' : 'How it works';
    $('.ev-note').textContent = old ? 'This is how it ran at E-Summit ’26. Rules for 2027 will be on Unstop.' : '';
    box.scrollTop = 0;
  }
  document.querySelectorAll('#road .more').forEach((b, i) => { b.onclick = () => { fill(i); box.showModal(); }; });
  $('.ev-prev').onclick = () => fill(at - 1);
  $('.ev-next').onclick = () => fill(at + 1);
  $('.ev-x').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') fill(at + (e.key === 'ArrowRight' ? 1 : -1)); });
})();
