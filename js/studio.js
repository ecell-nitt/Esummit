(() => {
  const $ = q => document.querySelector(q);
  const all = q => [...document.querySelectorAll(q)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const svg of all('#bulb')) {
    const lens = $('#glass path').cloneNode();
    lens.setAttribute('fill','url(#lens)');
    svg.append(lens);
    const shine = document.createElementNS('http://www.w3.org/2000/svg','path');
    shine.setAttribute('d','M121 119 Q126 86 157 74 M121 132 L122 138');
    shine.setAttribute('class','shine');
    svg.append(shine);
    if (motion) {
      svg.onpointermove = e => {
        const r = svg.getBoundingClientRect();
        shine.setAttribute('transform','translate('+((e.clientX-r.left)/r.width*12-5)+' 0)');
      };
      svg.onpointerleave = () => shine.removeAttribute('transform');
    }
  }
  const add = (parent, tag, text = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const link = document.createElement('a');
  const registerUrl = SITE.event.registerUrl && /^https:\/\/(?:[a-z0-9-]+\.)?unstop\.com\//i.test(SITE.event.registerUrl) ? SITE.event.registerUrl : '';
  if (registerUrl) {
    link.href = registerUrl; link.target = '_blank'; link.rel = 'noopener';
    link.textContent = 'Register on Unstop';
  } else {
    $('#registration').append('Unstop registration link coming soon. ');
    link.href = 'https://www.instagram.com/ecellnitt/';
    link.target = '_blank'; link.rel = 'noopener';
    link.textContent = 'Get updates on Instagram';
  }
  $('#registration').append(link);
  const sections = all('main section'), links = all('#menu a[href^="#"]');
  const bar = add($('#nav'),'div');
  bar.className = 'progress';
  let current;
  function update() {
    bar.style.transform = 'scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
    const active = sections.filter(s=>s.getBoundingClientRect().top < innerHeight*.38).pop();
    if (active !== current) {
      current = active;
      const want = active?.dataset.nav || '#'+active?.id;
      links.forEach(a => a.hash === want ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    }
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  update();

  const viewer = $('#viewer');
  viewer.onclick = e => { if (e.target.tagName !== 'IMG') viewer.close(); };
  all('#strip li').forEach(li => {
    const img = li.querySelector('img');
    const btn = add(li,'button');
    li.prepend(btn);
    btn.append(img);
    btn.onclick = () => {
      viewer.querySelector('img').src = img.src;
      viewer.querySelector('img').alt = viewer.querySelector('p').textContent = img.alt;
      viewer.showModal();
    };
  });
  all('.progs div').forEach((row,i) => {
    row.tabIndex = 0;
    row.onpointerenter = row.onfocus = () => $('.assembly').dataset.focus = i;
    row.onpointerleave = row.onblur = () => delete $('.assembly').dataset.focus;
  });
  if (!motion) return;
  all('.btn').forEach(el => {
    el.onpointermove = e => {
      if(e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
      el.style.transform = 'translate('+x*10+'px,'+y*8+'px)';
    };
    el.onpointerleave = () => el.style.transform = '';
  });
  const strip = $('#strip');
  function depth() {
    const rects = [...strip.children].map(el => el.getBoundingClientRect());
    rects.forEach((r,i) => {
      const d = Math.max(-1,Math.min(1,(r.left-parseFloat(getComputedStyle(strip).paddingLeft))/r.width));
      const vertical = Math.max(-1, Math.min(1, (r.top + r.height/2 - innerHeight/2) / (innerHeight/2)));
      strip.children[i].firstChild.style.transform = 'perspective(1200px) rotateY('+(-16*d)+'deg) rotateX('+(vertical*8)+'deg) rotateZ('+(vertical*2)+'deg) scale('+(1-.11*Math.abs(d))+')';
    });
  }
  strip.onscroll = depth;
  let depthFrame = 0;
  addEventListener('scroll', () => {
    if (!depthFrame) depthFrame = requestAnimationFrame(() => { depthFrame = 0; depth(); });
  }, { passive: true });
  addEventListener('resize',depth);
  depth();
  if (window.gsap && window.ScrollTrigger) {
    // Match the sponsor rows with movement tied to the page scroll.
    // Native horizontal browsing and the arrow buttons remain available.
    strip.classList.add('scroll-linked');
    const travel = { progress: 0 };
    gsap.to(travel, {
      progress: 1, ease: 'none',
      onUpdate: () => {
        strip.scrollLeft = travel.progress * Math.max(0, strip.scrollWidth - strip.clientWidth);
      },
      scrollTrigger: {
        trigger: strip, start: 'top 85%', end: 'bottom 15%', scrub: .5
      }
    });
    gsap.from('#strip li',{y:60,rotation:4,stagger:.1,scrollTrigger:{trigger:strip,start:'top 95%',end:'top 50%',scrub:true}});
    gsap.from('#bulb',{scale:1.18,scrollTrigger:{trigger:'#bulb',start:'top 90%',end:'center 55%',scrub:true}});
  }
})();
