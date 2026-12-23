/* WAYPOINT globe: a cobalt Earth drawn in cream dots. The eight markets are drawn denser and light up
   when chosen; routes rise as arcs from the origin with light travelling along them. */
import * as THREE from "three";
import { LAND, MENA, OUTLINES } from "./geo.js";
import { COUNTRIES } from "./data.js";

const KEYS = [null, "SA", "AE", "QA", "KW", "BH", "OM", "JO", "EG"];
const IDX = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const toV = (lon, lat, r = 1) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
  return new THREE.Vector3(r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a)); };
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));

export function createGlobe(canvas, opts = {}) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const world = new THREE.Group(); scene.add(world);
  const C = { cream: new THREE.Color("#F4F0E6"), dim: new THREE.Color("#7C93FF"), lime: new THREE.Color("#C8FF2E"), white: new THREE.Color("#FFFFFF"), ink: new THREE.Color("#0A0A0B") };

  /* ---- the sphere ---- */
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.995, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uSun: { value: new THREE.Vector3(-0.4, 0.6, 1).normalize() } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vV;
      void main(){ float l = max(dot(vN, uSun), 0.); float f = pow(1. - max(dot(vN, vV), 0.), 2.4);
        vec3 deep = vec3(.035,.09,.62), lit = vec3(.11,.24,1.);
        vec3 c = mix(deep, lit, .25 + .75*l); c += vec3(.75,.85,1.) * f * .55;
        gl_FragColor = vec4(c, 1.); }` }));
  world.add(sphere);
  // outer halo
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(0., 1. - abs(dot(vN, vV))), 3.); float k = smoothstep(0., 1., f) * .32;
      gl_FragColor = vec4(vec3(.82,.88,1.), k * (1. - pow(f, 6.))); }` }));
  scene.add(halo);

  /* ---- land dots ---- */
  const landBits = bytes(LAND.b64), menaGrid = bytes(MENA.b64);
  const isLand = (lon, lat) => { const x = Math.floor((lon + 180) / 360 * LAND.w) % LAND.w, y = Math.min(LAND.h - 1, Math.floor((90 - lat) / 180 * LAND.h)); const i = y * LAND.w + x; return (landBits[i >> 3] >> (i & 7)) & 1; };
  const menaAt = (lon, lat) => { const x = Math.floor((lon - MENA.lon0) / MENA.step), y = Math.floor((MENA.lat1 - lat) / MENA.step); if (x < 0 || y < 0 || x >= MENA.w || y >= MENA.h) return 0; return menaGrid[y * MENA.w + x]; };
  const dots = []; // [lon, lat, k, size]
  const N = 52000, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i + 0.5) / N * 2, lat = Math.asin(y) * 180 / Math.PI, lon = (((i * ga) * 180 / Math.PI) % 360 + 360) % 360 - 180;
    if (!isLand(lon, lat)) continue;
    if (menaAt(lon, lat)) continue;   // the eight markets get their own denser grid
    dots.push([lon, lat, 0, 1]);
  }
  for (let y = 0; y < MENA.h; y += 2) for (let x = (y / 2) % 2; x < MENA.w; x += 2) {
    const k = menaGrid[y * MENA.w + x]; if (!k) continue;
    dots.push([MENA.lon0 + (x + 0.5) * MENA.step, MENA.lat1 - (y + 0.5) * MENA.step, k, 0.62]);
  }
  // Bahrain is a speck at this scale: give it a small cluster so it can be seen and chosen
  { const [lo, la] = COUNTRIES.BH.lonlat; for (let a = 0; a < 7; a++) { const r = a ? 0.16 : 0; dots.push([lo + r * Math.cos(a), la + r * Math.sin(a), 5, 0.62]); } }

  const dotGeo = new THREE.CircleGeometry(0.0042, 6);
  const dotMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const inst = new THREE.InstancedMesh(dotGeo, dotMat, dots.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  dots.forEach(([lon, lat, k, s], i) => {
    const p = toV(lon, lat, 1.001); q.setFromUnitVectors(Z, p.clone().normalize()); sc.setScalar(k ? 0.62 : 1);
    m4.compose(p, q, sc); inst.setMatrixAt(i, m4); inst.setColorAt(i, k ? C.cream : C.dim);
  });
  world.add(inst);

  /* ---- outlines of the eight markets ---- */
  const outlineMats = {};
  for (const [k, rings] of Object.entries(OUTLINES)) {
    const mat = outlineMats[k] = new THREE.LineBasicMaterial({ color: C.cream, transparent: true, opacity: 0.55, toneMapped: false });
    for (const r of rings) { const pts = []; for (let i = 0; i < r.length; i += 2) pts.push(toV(r[i], r[i + 1], 1.0025)); pts.push(pts[0]);
      world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat)); }
  }

  /* ---- capital pins ---- */
  const pins = {};
  for (const k of KEYS.slice(1)) {
    const g = new THREE.Group(), [lo, la] = COUNTRIES[k].lonlat, p = toV(lo, la, 1.003);
    g.position.copy(p); g.quaternion.setFromUnitVectors(Z, p.clone().normalize());
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.011, 0.016, 32), new THREE.MeshBasicMaterial({ color: C.white, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide }));
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.008, 24), new THREE.MeshBasicMaterial({ color: C.white, transparent: true, opacity: 0, toneMapped: false }));
    const wave = new THREE.Mesh(new THREE.RingGeometry(0.014, 0.017, 40), new THREE.MeshBasicMaterial({ color: C.lime, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    g.add(ring, core, wave); world.add(g); pins[k] = { g, ring, core, wave, on: 0, role: null };
  }

  /* ---- routes ---- */
  const routes = [];
  const arcMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uT: { value: 0 }, uGrow: { value: 0 }, uCol: { value: C.lime.clone() } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT, uGrow; uniform vec3 uCol; varying vec2 vUv;
      void main(){ if (vUv.x > uGrow) discard;
        float dash = smoothstep(.35,.5, fract(vUv.x*26. - uT*1.4)) * .55 + .45;
        float head = smoothstep(uGrow - .06, uGrow, vUv.x) * step(uGrow, .999);
        gl_FragColor = vec4(mix(uCol, vec3(1.), head*.8), dash); }` });
  function makeRoute(a, b, order) {
    const A = toV(...COUNTRIES[a].lonlat), B = toV(...COUNTRIES[b].lonlat);
    const ang = A.angleTo(B), lift = 0.06 + ang * 0.55;
    const pts = []; for (let i = 0; i <= 64; i++) { const t = i / 64; const p = new THREE.Vector3().copy(A).lerp(B, t).normalize(); p.multiplyScalar(1.004 + Math.sin(Math.PI * t) * lift); pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0042, 8, false), arcMat());
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), new THREE.MeshBasicMaterial({ color: C.white, toneMapped: false }));
    world.add(mesh, bead);
    return { a, b, curve, mesh, bead, born: clock - order * 0.35, dur: 1.2 + ang * 1.2 };
  }
  function clearRoutes() { for (const r of routes) { world.remove(r.mesh, r.bead); r.mesh.geometry.dispose(); r.mesh.material.dispose(); } routes.length = 0; }

  /* ---- state ---- */
  let origin = null, dests = [], hover = null;
  function paint() {
    const col = new THREE.Color();
    dots.forEach(([, , k], i) => {
      if (!k) return; const key = KEYS[k];
      if (key === origin) col.copy(C.white); else if (dests.includes(key)) col.copy(C.lime); else if (key === hover) col.set("#FFFFFF").lerp(C.cream, 0.35); else col.copy(C.cream);
      inst.setColorAt(i, col);
    });
    inst.instanceColor.needsUpdate = true;
    for (const [k, mat] of Object.entries(outlineMats)) { const key = KEYS[k]; mat.color.copy(key === origin ? C.white : dests.includes(key) ? C.lime : C.cream); mat.opacity = key === origin || dests.includes(key) || key === hover ? 1 : 0.5; }
    for (const [k, p] of Object.entries(pins)) { p.role = k === origin ? "origin" : dests.includes(k) ? "dest" : null; }
  }
  paint();

  /* ---- camera and interaction ---- */
  const view = { lon: 20, lat: 18, dist: 5.4, tLon: 20, tLat: 18, tDist: 5.4, spin: !reduce };
  let drag = null, lastMove = 0;
  canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, lon: view.tLon, lat: view.tLat }; view.spin = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (drag) { view.tLon = drag.lon - (e.clientX - drag.x) * 0.25; view.tLat = Math.max(-60, Math.min(70, drag.lat + (e.clientY - drag.y) * 0.25)); lastMove = performance.now(); return; }
    const k = pick(e); if (k !== hover) { hover = k; paint(); canvas.style.cursor = k ? "pointer" : "grab"; opts.onHover && opts.onHover(k, e); }
  });
  const end = e => { if (!drag) return; const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); drag = null; if (moved < 6) { const k = pick(e); if (k && opts.onPick) opts.onPick(k); } };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", () => { drag = null; });
  canvas.addEventListener("pointerleave", () => { if (hover) { hover = null; paint(); opts.onHover && opts.onHover(null); } });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam); const hit = ray.intersectObject(sphere)[0]; if (!hit) return null;
    const p = world.worldToLocal(hit.point.clone()).normalize();
    const lat = Math.asin(p.y) * 180 / Math.PI, lon = Math.atan2(-p.z, p.x) * 180 / Math.PI;
    const k = menaAt(lon, lat); if (k) return KEYS[k];
    // forgiving pick for the small Gulf states: nearest capital within ~1.4 degrees
    let best = null, bd = 1.4; for (const key of KEYS.slice(1)) { const [lo, la] = COUNTRIES[key].lonlat; const d = Math.hypot(lo - lon, la - lat); if (d < bd) { bd = d; best = key; } }
    return best;
  }

  let W = 0, H = 0, framing = opts.framing || (() => ({ x: 0, y: 0, scale: 1 }));
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  size(); addEventListener("resize", size);

  /* ---- loop ---- */
  let clock = 0, last = performance.now(), raf = 0, visible = true, alive = true;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && alive && !raf) raf = requestAnimationFrame(frame); }); io.observe(canvas);
  function frame(now) {
    raf = 0; if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
    if (view.spin && performance.now() - lastMove > 2500) view.tLon -= dt * 4;
    const k = 1 - Math.pow(0.0015, dt);
    view.lon += (view.tLon - view.lon) * k; view.lat += (view.tLat - view.lat) * k; view.dist += (view.tDist - view.dist) * k;
    const f = framing(W, H);
    const dir = toV(view.lon, view.lat, 1);
    cam.position.copy(dir).multiplyScalar(view.dist / f.scale); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0);
    cam.setViewOffset(W, H, -f.x * W, -f.y * H, W, H);
    halo.quaternion.copy(cam.quaternion);
    // pins
    for (const p of Object.values(pins)) {
      const want = p.role ? 1 : 0; p.on += (want - p.on) * Math.min(1, dt * 6);
      p.ring.material.opacity = p.core.material.opacity = p.on;
      p.ring.material.color.copy(p.role === "origin" ? C.white : C.lime); p.core.material.color.copy(p.role === "origin" ? C.white : C.lime);
      const w = (clock * 0.8) % 1; p.wave.scale.setScalar(1 + w * 1.6); p.wave.material.opacity = p.on * (1 - w) * 0.8;
      p.wave.material.color.copy(p.role === "origin" ? C.white : C.lime);
    }
    // routes
    for (const r of routes) {
      const u = Math.max(0, Math.min(1, (clock - r.born) / r.dur)), e = 1 - Math.pow(1 - u, 3);
      r.mesh.material.uniforms.uGrow.value = e; r.mesh.material.uniforms.uT.value = clock;
      const tb = u < 1 ? e : ((clock - r.born - r.dur) * 0.28) % 1; r.bead.position.copy(r.curve.getPointAt(Math.min(0.999, tb)));
      r.bead.visible = u > 0;
    }
    renderer.render(scene, cam);
    if (visible) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    setRoute(o, d = []) {
      origin = o; dests = d.filter(x => x !== o); paint(); clearRoutes();
      if (origin) dests.forEach((b, i) => routes.push(makeRoute(origin, b, i)));
    },
    focusMena(close = false) { view.spin = false; view.tLon = 44; view.tLat = 25; view.tDist = close ? 3.5 : 4.1; },
    focusWorld() { view.tDist = 5.4; view.spin = !reduce; },
    setFraming(fn) { framing = fn; },
    destroy() { alive = false; cancelAnimationFrame(raf); io.disconnect(); renderer.dispose(); },
    resize: size
  };
}
