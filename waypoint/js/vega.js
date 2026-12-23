/* Vega, the same robot as in the rest of the portfolio, sitting in WAYPOINT's interview card.
   He looks at your pointer, talks while he writes, nods when he understands and leans in while he works. */
import * as THREE from "three";
import { Guide, makeEnv } from "../../assets/js/guide.js";

export function mountVega(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { return { talk() {}, nod() {}, wave() {}, work() {}, idle() {} }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 20);
  scene.add(new THREE.HemisphereLight(0xdfe4ff, 0x10163a, 1.0));
  const key = new THREE.SpotLight(0xffffff, 26, 10, 0.7, 0.8, 1.4); key.position.set(0.8, 4, 2.5); key.target.position.set(0, 1.2, 0); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xc8ff2e, 1.6); rim.position.set(-2.5, 2.5, -2); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xe6eaff, 0.9); fill.position.set(0.5, 1.5, 4); scene.add(fill);
  const g = new Guide({ env: makeEnv(renderer), lite: true });
  g.homeYaw = 0; g.yaw = 0; g.root.rotation.y = 0;
  g.floorGlow.visible = g.shadow.visible = false;
  scene.add(g.root);

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.set(0, 1.25, 3.5); cam.lookAt(0, 1.12, 0); cam.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(canvas);

  const look = new THREE.Vector3(0, 1.4, 3), ptr = new THREE.Vector2(0.3, -0.1);
  addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect();
    ptr.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5))), Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (innerHeight * 0.5)))); }, { passive: true });
  let mode = "idle", t = 0, last = performance.now(), visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(canvas);
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (mode === "work") look.set(Math.sin(t * 0.7) * 0.5, 0.9 + Math.sin(t * 1.3) * 0.1, 1.4);
    else look.set(ptr.x * 2.2, 1.4 - ptr.y * 1.4, 3);
    g.update(dt, { mode: mode === "work" ? "idle" : g.speaking ? "talk" : "idle", target: look, cam: cam.position });
    renderer.render(scene, cam);
    if (visible) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  setTimeout(() => g.wave(2.2), 500);
  return {
    talk: s => g.talk(s || 2), nod: () => g.nod(), wave: () => g.wave(2.2),
    work() { mode = "work"; }, idle() { mode = "idle"; }
  };
}
