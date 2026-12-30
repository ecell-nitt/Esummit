/* Floating wire globe. Keep the CSS illustration if WebGL is unavailable. */
(() => {
  const canvas = document.querySelector('#hero-globe');
  const T = window.THREE;
  if (!canvas || !T) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch { return; }
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, .1, 50);
  camera.position.z = 5;
  const globe = new T.Group();
  scene.add(globe);
  const sphere = new T.Mesh(
    new T.SphereGeometry(1, 64, 48),
    new T.MeshPhongMaterial({ color: 0x293718, shininess: 45 })
  );
  globe.add(sphere);
  const grid = new T.LineBasicMaterial({ color: 0xd5fa51, transparent: true, opacity: .67 });
  const curve = points => {
    const line = new T.Line(new T.BufferGeometry().setFromPoints(points), grid);
    globe.add(line);
  };
  const radius = 1.004;
  for (let lat = -75; lat <= 75; lat += 15) {
    const a = lat * Math.PI / 180, points = [];
    for (let j = 0; j <= 128; j++) {
      const t = j * Math.PI * 2 / 128;
      points.push(new T.Vector3(radius*Math.cos(a)*Math.cos(t), radius*Math.sin(a), radius*Math.cos(a)*Math.sin(t)));
    }
    curve(points);
  }
  for (let lon = 0; lon < 360; lon += 15) {
    const a = lon * Math.PI / 180, points = [];
    for (let j = 0; j <= 64; j++) {
      const t = -Math.PI/2 + j*Math.PI/64;
      points.push(new T.Vector3(radius*Math.cos(t)*Math.cos(a), radius*Math.sin(t), radius*Math.cos(t)*Math.sin(a)));
    }
    curve(points);
  }
  scene.add(new T.AmbientLight(0xd5e8ab, 1.25));
  const light = new T.DirectionalLight(0xe3ff81, 2.2);
  light.position.set(-3, 4, 5);
  scene.add(light);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true, frame = 0, drawn = false;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  function draw(t = 0) {
    frame = 0;
    globe.rotation.set(.22, reduced.matches ? .4 : .4 + t*.00013 + scrollY*.004, -.15);
    if (!window.TRIP?.live && !(drawn && document.documentElement.classList.contains('crossing'))) { renderer.render(scene, camera); drawn = true; }
    if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.position.z = 3.9 / Math.min(1, w/h);
    camera.updateProjectionMatrix();
    if (!frame) draw();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
    if (visible && !frame) draw();
  }).observe(canvas);
  addEventListener('scroll', () => { if (reduced.matches && visible) draw(); }, { passive: true });
  reduced.addEventListener('change', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (visible) draw();
  });
  resize();
  canvas.classList.add('globe-ready');
})();
