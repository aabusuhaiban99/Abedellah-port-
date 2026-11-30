/* The small Vega on the main page: follows your pointer, waves hello, gestures at the page when it has a tip,
   and talks while the chat answers. Loaded after the page so it never slows the first paint. */
const dock = document.getElementById("vegaDock"), canvas = document.getElementById("vegaBot");
if (dock && canvas) {
  const ready = document.readyState === "complete" ? Promise.resolve() : new Promise(r => addEventListener("load", r, { once: true }));
  ready.then(start).catch(() => dock.classList.add("nogl"));
}
async function start() {
  const THREE = await import("three");
  const { Guide, makeEnv } = await import("./guide.js");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { dock.classList.add("nogl"); return; }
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
  setTimeout(() => guide.wave(2.2), document.documentElement.classList.contains("no-intro") ? 900 : 3000);

  const clock = new THREE.Clock(); let acc = 0;
  const target = new THREE.Vector3(), pagePt = new THREE.Vector3(-2.4, 1.9, 1.4);
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05); acc += dt;
    if (document.hidden) return;
    if (acc < 1 / 45 && !reduce) return; // a 45fps cap keeps it light
    const step = acc; acc = 0; t += step;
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
