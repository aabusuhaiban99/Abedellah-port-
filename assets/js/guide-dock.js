/* The small Vega on the main page: follows your pointer, waves hello, gestures at the page when it has a tip,
   and talks while the chat answers. Loaded after the page so it never slows the first paint. */
const dock = document.getElementById("vegaDock"), canvas = document.getElementById("vegaBot");
if (dock && canvas) {
  const ready = document.readyState === "complete" ? Promise.resolve() : new Promise(r => addEventListener("load", r, { once: true }));
  ready.then(start).catch(() => { dock.classList.add("nogl"); land(); });
}
function land() {
  dock.classList.add("landed");
  dispatchEvent(new CustomEvent("vega:landed"));
}
async function start() {
  const THREE = await import("three");
  const { Guide, makeEnv } = await import("./guide.js");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { dock.classList.add("nogl"); land(); return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 20);
  scene.add(new THREE.HemisphereLight(0x4a3826, 0x000000, 0.9));
  const key = new THREE.SpotLight(0xffc27a, 26, 10, 0.7, 0.8, 1.4); key.position.set(0.8, 4, 2.5); key.target.position.set(0, 1.2, 0); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffb45c, 2.2); rim.position.set(-2.5, 2.5, -2); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe8cc, 0.8); fill.position.set(0.5, 1.5, 4); scene.add(fill);
  const guide = new Guide({ env: makeEnv(renderer), lite: true });
  guide.homeYaw = 0; guide.yaw = 0; guide.root.rotation.y = 0;
  guide.floorGlow.visible = guide.shadow.visible = false;
  scene.add(guide.root);

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = 26; camera.position.set(0, 1.38, 3.25); camera.lookAt(0, 1.3, 0);
    camera.updateProjectionMatrix();
  }
  size(); addEventListener("resize", size);

  // where to look: your pointer, the chat, or the page
  const look = new THREE.Vector3(0, 1.4, 3), ptr = new THREE.Vector2(0.4, -0.2);
  addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.25;
    ptr.set(Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth * 0.5))), Math.max(-1, Math.min(1, (e.clientY - cy) / (innerHeight * 0.5))));
  }, { passive: true });
  let chat = false, pointUntil = 0, t = 0;
  addEventListener("vega:open", () => { chat = true; });
  addEventListener("vega:close", () => { chat = false; });
  addEventListener("vega:talk", e => guide.talk(e.detail || 2));
  addEventListener("vega:tip", e => { if (e.detail === "hello") guide.wave(2.4); else pointUntil = t + 2.2; });
  addEventListener("vega:landed", () => guide.wave(2.2));

  /* Entrance: once the page intro is over, Vega streaks in across the screen and settles into his corner */
  let fly = null;
  const introLeft = Math.max(document.documentElement.classList.contains("no-intro") ? 300 : 2500 - performance.now(), 200);
  setTimeout(land, introLeft);   // no entrance: he simply appears in his corner once the intro is over
  function makeFlight() {
    const W = innerWidth, H = innerHeight, mob = W < 760;
    // waypoints, relative to the corner it lands in (x, y in px, then scale)
    const K = mob ? [[-W * 1.05, -H * 0.62, 1.5], [-W * 0.55, -H * 0.3, 1.35], [-W * 0.72, -H * 0.12, 1.2], [-W * 0.25, -H * 0.24, 1.08], [0, 0, 1]]
                  : [[-W * 1.02, -H * 0.58, 1.7], [-W * 0.7, -H * 0.18, 1.5], [-W * 0.46, -H * 0.5, 1.3], [-W * 0.22, -H * 0.16, 1.12], [0, 0, 1]];
    const trail = document.createElement("canvas"); trail.className = "vega-trail"; document.body.append(trail);
    const d = Math.min(devicePixelRatio || 1, 2); trail.width = W * d; trail.height = H * d; const tg = trail.getContext("2d"); tg.scale(d, d);
    dock.classList.add("flying");
    return { K, t: 0, dur: 2.1, trail, tg, pts: [], done: false };
  }
  const cr = (p0, p1, p2, p3, u) => 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  function flightAt(K, k) {
    const n = K.length - 1, f = Math.min(n - 1e-6, k * n), i = Math.floor(f), u = f - i;
    const P = j => K[Math.max(0, Math.min(n, j))];
    return [0, 1, 2].map(c => cr(P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c], u));
  }
  function stepFlight(dt) {
    const F = fly; F.t += dt;
    const k = Math.min(1, F.t / F.dur), e = 1 - Math.pow(1 - k, 2.2);
    const [x, y, sc] = flightAt(F.K, e), [x2, y2] = flightAt(F.K, Math.min(1, e + 0.02));
    dock.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
    // face where it is going and lean into it
    const vx = x2 - x, vy = y2 - y, sp = Math.hypot(vx, vy);
    target.set(Math.sign(vx || 1) * 3, 1.3 - vy * 0.02, 1.2);
    guide.update(dt, { mode: "idle", target, cam: camera.position });
    guide.body.rotation.z = THREE.MathUtils.clamp(-vx * 0.02, -0.55, 0.55) * (1 - k);
    guide.body.rotation.x = Math.min(0.5, sp * 0.02) * (1 - k);
    // the light trail behind the thruster
    const r = dock.getBoundingClientRect();
    F.pts.push([r.left + r.width / 2, r.top + r.height * 0.6, F.t]);
    F.pts = F.pts.filter(p => F.t - p[2] < 0.45);
    const g = F.tg; g.clearRect(0, 0, innerWidth, innerHeight); g.lineCap = "round";
    for (let i = 1; i < F.pts.length; i++) {
      const a = F.pts[i - 1], b = F.pts[i], age = (F.t - b[2]) / 0.45;
      g.strokeStyle = `rgba(255,${190 + 50 * (1 - age)},${110 + 80 * (1 - age)},${(1 - age) * 0.85})`; g.lineWidth = (1 - age) * 10 * sc;
      g.shadowColor = "rgba(255,170,70,.9)"; g.shadowBlur = 18; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    if (k >= 1 && !F.done) { F.done = true; dock.style.transform = ""; dock.classList.remove("flying"); land(); }
    if (F.done && F.pts.length === 0) { F.trail.remove(); fly = null; }
  }

  const clock = new THREE.Clock(); let acc = 0;
  const target = new THREE.Vector3(), pagePt = new THREE.Vector3(-2.4, 1.9, 1.4);
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05); acc += dt;
    if (document.hidden) return;
    if (acc < 1 / 45 && !reduce) return; // a 45fps cap keeps it light
    const step = acc; acc = 0; t += step;
    if (fly) { stepFlight(step); renderer.render(scene, camera); return; }
    let mode = "idle", tp = null;
    if (chat) { mode = "talk"; }
    else if (t < pointUntil) { mode = "point"; tp = pagePt; }
    else { tp = target.set(ptr.x * 2.2, 1.45 - ptr.y * 1.1, 2.6); look.lerp(tp, 0.15); tp = look; }
    guide.update(step, { mode, target: tp, cam: camera.position });
    renderer.render(scene, camera);
  }
  if (reduce) { for (let i = 0; i < 60; i++) guide.update(1 / 30, { mode: "idle", cam: camera.position }); renderer.render(scene, camera);
    addEventListener("vega:talk", () => renderer.render(scene, camera)); }
  else renderer.setAnimationLoop(frame);
}
