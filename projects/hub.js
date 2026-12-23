/* The Lab: pick a project like picking a level. A retro TV floats in space with project cards orbiting it.
   Live projects play on the TV; the ones still being built show static and a loading bar. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export const PROJECTS = [
  { id: "aura", ch: "01", name: "AURA-VISION", live: true, line: "Advisory ERP for the MENA region", line_ar: "نظام ERP استشاري لمنطقة الشرق الأوسط وشمال أفريقيا", href: "../aura/index.html", hue: 0.7 },
  { id: "wp", ch: "02", name: "WAYPOINT", live: true, line: "Market entry for MENA: rules, real cases and the numbers", line_ar: "دخول أسواق الشرق الأوسط وشمال أفريقيا: القوانين والحالات الحقيقية والأرقام", href: "../waypoint/index.html", hue: 0.62 },
  { id: "p3", ch: "03", name: "Project 03", live: false, load: 0.17, line: "Classified. Built for retail in the Gulf.", line_ar: "سري. مصمم لقطاع التجزئة في الخليج.", hue: 0.9 },
  { id: "p4", ch: "04", name: "Project 04", live: false, load: 0.06, line: "Classified. Still on the whiteboard.", line_ar: "سري. ما زال على اللوح.", hue: 0.12 }
];

export function startHub(canvas, { onSelect, manual } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const dpr = Math.min(devicePixelRatio, 1.75); renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.05, 200); const camHome = V(0, 0.35, 7.6);

  /* ---- deep space: nebula dome and stars ---- */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uT; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 p = vP * 3.; float f = n(p)*.55 + n(p*2.1+uT*.01)*.3 + n(p*4.3)*.15;
        vec3 base = mix(vec3(.012,.012,.015), vec3(.05,.05,.06), smoothstep(.35,.85,f));
        base += vec3(.09,.09,.11) * pow(max(0., 1. - length(vP.xy - vec2(.15,.05))*1.4), 3.) * .9;
        base += vec3(.02,.09,.16) * pow(max(0., 1. - length(vP.xy + vec2(.55,.25))*1.6), 3.) * .6;
        gl_FragColor = vec4(base, 1.); }` }));
  scene.add(dome);
  const NS = 2600, sp = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) { const v = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(30 + Math.random() * 40); sp.set([v.x, v.y, v.z], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xdfe3ff, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false })));

  /* ---- light ---- */
  scene.add(new THREE.HemisphereLight(0xcfd2ff, 0x0c0d10, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
  const rimV = new THREE.PointLight(0x6f9bff, 30, 12, 1.6); rimV.position.set(-3, 1.5, -2); scene.add(rimV);
  const rimC = new THREE.PointLight(0x4fd8ff, 14, 10, 1.6); rimC.position.set(3, -1, -1.5); scene.add(rimC);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: 0x0b0b0d, side: THREE.BackSide })));
  [[0xffffff, V(0, 6, 4), 6], [0x6f9bff, V(-6, 1, -2), 4], [0x4fd8ff, V(6, 0, 1), 3]].forEach(([c, p, s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3), side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); envScene.add(m); });
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;

  /* ---- light rays behind the TV ---- */
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShaderMaterial({ ...ADD, uniforms: { uT: { value: 0 }, uA: { value: 0.9 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT, uA; varying vec2 vUv;
      void main(){ vec2 p = vUv - .5; float a = atan(p.y, p.x), r = length(p);
        float rays = pow(.5 + .5*sin(a*18. + uT*.25), 8.) * .8 + pow(.5 + .5*sin(a*7. - uT*.15), 14.) * .6;
        float fall = smoothstep(.5, .05, r) * smoothstep(0., .08, r);
        vec3 c = mix(vec3(1.,.5,.22), vec3(.45,.72,1.), .5 + .5*sin(a*2. + uT*.1));
        float k = rays * fall * uA + smoothstep(.22,.0,r) * .55 * uA;
        gl_FragColor = vec4(c * k, k); }` }));
  rays.position.set(0, 0.1, -2.2); scene.add(rays);

  /* ---- the TV ---- */
  const tv = new THREE.Group(); scene.add(tv);
  const shape = new THREE.Shape(); const W = 2.3, H = 1.75, R = 0.28;
  shape.moveTo(-W / 2 + R, -H / 2); shape.lineTo(W / 2 - R, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R); shape.lineTo(W / 2, H / 2 - R); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2);
  shape.lineTo(-W / 2 + R, H / 2); shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R); shape.lineTo(-W / 2, -H / 2 + R); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2);
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xd9dbe2, roughness: 0.42, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 6, curveSegments: 18 }), shell);
  body.position.z = -0.7; tv.add(body);
  // recessed dark bezel and the screen
  const bez = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.28), new THREE.MeshStandardMaterial({ color: 0x15161c, roughness: 0.6 })); bez.position.set(-0.28, 0.06, 0.645); tv.add(bez);
  const scrC = document.createElement("canvas"); scrC.width = 640; scrC.height = 480; const sx = scrC.getContext("2d");
  const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
  const scrGeo = new THREE.PlaneGeometry(1.48, 1.12, 24, 18); const pos = scrGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, 0.06 - (x * x + y * y) * 0.06); }   // CRT bulge
  scrGeo.computeVertexNormals();
  const screen = new THREE.Mesh(scrGeo, new THREE.MeshStandardMaterial({ map: scrT, emissive: 0xffffff, emissiveMap: scrT, emissiveIntensity: 1.25, roughness: 0.15, metalness: 0 }));
  screen.position.set(-0.28, 0.06, 0.66); tv.add(screen);
  // side panel: dial, the orange button, speaker slots
  const dark = new THREE.MeshStandardMaterial({ color: 0x23242b, roughness: 0.5, metalness: 0.3 });
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.1, 40), dark); dial.rotation.x = Math.PI / 2; dial.position.set(0.82, 0.42, 0.68); tv.add(dial);
  const dialTick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff })); dialTick.position.set(0, 0.06, 0.06); dial.add(dialTick); dialTick.rotation.x = -Math.PI / 2; dialTick.position.set(0, 0.06, 0.07);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.25, clearcoat: 1, emissive: 0xff3a00, emissiveIntensity: 0.35 }));
  btn.rotation.x = Math.PI / 2; btn.position.set(0.82, 0.02, 0.62); tv.add(btn);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.025, 0.02), dark); s.position.set(0.82, -0.3 - i * 0.07, 0.635); tv.add(s); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 3, 0.6), toneMapped: false })); lamp.position.set(0.95, -0.72, 0.63); tv.add(lamp);
  // feet and antenna
  for (const fx of [-0.7, 0.7]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 20), dark); f.position.set(fx, -H / 2 - 0.12, 0); tv.add(f); }
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xcfd2dc, metalness: 1, roughness: 0.2 }));
    a.position.set(s * 0.32, H / 2 + 0.5, -0.1); a.rotation.z = -s * 0.45; tv.add(a);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), a.material); tip.position.set(s * 0.56, H / 2 + 0.99, -0.1); tv.add(tip); }
  tv.rotation.set(0.05, -0.22, 0.02);

  /* ---- project cards orbiting the TV ---- */
  const cards = PROJECTS.map((p, i) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 340; const g = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.83), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
    scene.add(m); return { p, m, g, c, tex, a: (i / PROJECTS.length) * Math.PI * 2 };
  });
  function drawCard(cd, t, sel) {
    const { g, c, p } = cd, W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    const r = 26; g.save(); g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, r); g.clip();
    if (p.live && p.id === "wp") {
      g.fillStyle = "#1F3BFF"; g.fillRect(0, 0, W, H);
      const cx = W * 0.74, cy = H * 0.62, R = 150;
      for (let la = -80; la <= 80; la += 9) for (let lo = 0; lo < 360; lo += 9) { const a = (lo + t * 12) * Math.PI / 180, b = la * Math.PI / 180, z = Math.cos(b) * Math.cos(a); if (z < 0) continue;
        g.fillStyle = `rgba(242,238,228,${0.25 + z * 0.6})`; g.beginPath(); g.arc(cx + Math.cos(b) * Math.sin(a) * R, cy - Math.sin(b) * R, 2.2, 0, 7); g.fill(); }
      g.strokeStyle = "#C8FF2E"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 70, cy - 20); g.quadraticCurveTo(cx - 10, cy - 110, cx + 60, cy + 10); g.stroke();
      g.fillStyle = "#fff"; g.font = "800 56px Syne, sans-serif"; g.fillText("WAYPOINT", 30, H - 46);
      g.font = "500 22px 'Space Grotesk', sans-serif"; g.fillStyle = "rgba(255,255,255,.85)"; g.fillText("CH " + p.ch + "  ·  LIVE", 30, 48);
      g.fillStyle = "#d4ff3a"; g.beginPath(); g.arc(W - 40, 40, 9 + Math.sin(t * 4) * 2, 0, Math.PI * 2); g.fill();
    } else if (p.live) {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#120c08"); gr.addColorStop(0.5, "#b8401a"); gr.addColorStop(1, "#ffb067"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(255,255,255,${0.12 + k * 0.03})`; g.lineWidth = 2; g.beginPath(); g.ellipse(W * 0.72, H * 0.55, 40 + k * 26 + Math.sin(t + k) * 4, 16 + k * 10, -0.4, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = "#fff"; g.font = "800 50px Syne, sans-serif"; g.fillText("AURA-", 30, H - 92); g.fillText("VISION", 30, H - 42);
      g.font = "500 22px 'Space Grotesk', sans-serif"; g.fillStyle = "rgba(255,255,255,.8)"; g.fillText("CH " + p.ch + "  ·  LIVE", 30, 48);
      g.fillStyle = "#d4ff3a"; g.beginPath(); g.arc(W - 40, 40, 9 + Math.sin(t * 4) * 2, 0, Math.PI * 2); g.fill();
    } else {
      const img = g.createImageData(W, H); for (let k = 0; k < img.data.length; k += 4) { const v = Math.random() * 90; img.data[k] = v; img.data[k + 1] = v; img.data[k + 2] = v + 20; img.data[k + 3] = 255; } g.putImageData(img, 0, 0);
      g.fillStyle = "rgba(10,10,11,.62)"; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.85)"; g.font = "500 22px 'Space Grotesk', sans-serif"; g.fillText("CH " + p.ch + "  ·  IN THE LAB", 30, 48);
      g.font = "700 46px 'Space Grotesk', sans-serif"; g.fillStyle = "#fff"; g.fillText(p.name, 30, H - 86);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(30, H - 56, W - 60, 12);
      const w = (W - 60) * (p.load + Math.sin(t * 1.3 + p.load * 9) * 0.004); g.fillStyle = "#d6dce6"; g.fillRect(30, H - 56, w, 12);
      g.font = "600 20px 'Space Grotesk', sans-serif"; g.fillStyle = "rgba(255,255,255,.7)"; g.fillText(`LOADING ${Math.round(p.load * 100)}%`, W - 190, 48);
    }
    g.restore();
    g.strokeStyle = sel ? "#d4ff3a" : "rgba(255,255,255,.35)"; g.lineWidth = sel ? 8 : 3; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, r); g.stroke();
    cd.tex.needsUpdate = true;
  }

  /* ---- what plays on the TV ---- */
  function drawScreen(t, p, flip) {
    const g = sx, W = 640, H = 480;
    if (p.live && flip > 0.4 && p.id === "wp") {
      g.fillStyle = "#1F3BFF"; g.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2 - 10, R = 175;
      for (let la = -84; la <= 84; la += 7) for (let lo = 0; lo < 360; lo += 7) { const a = (lo + t * 10) * Math.PI / 180, b = la * Math.PI / 180, z = Math.cos(b) * Math.cos(a); if (z < 0) continue;
        g.fillStyle = `rgba(242,238,228,${0.15 + z * 0.55})`; g.beginPath(); g.arc(cx + Math.cos(b) * Math.sin(a) * R, cy - Math.sin(b) * R, 2, 0, 7); g.fill(); }
      const k = (t * 0.5) % 1; g.strokeStyle = "#C8FF2E"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 90, cy + 10); g.quadraticCurveTo(cx, cy - 120, cx + 100, cy + 30); g.stroke();
      const bx = (1 - k) * (1 - k) * (cx - 90) + 2 * (1 - k) * k * cx + k * k * (cx + 100), by = (1 - k) * (1 - k) * (cy + 10) + 2 * (1 - k) * k * (cy - 120) + k * k * (cy + 30);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(bx, by, 8, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.font = "800 60px Syne, sans-serif"; g.textAlign = "center"; g.fillText("WAYPOINT", W / 2, H - 70);
      g.font = "500 22px 'Space Grotesk', sans-serif"; g.fillStyle = "rgba(230,232,255,.9)"; g.fillText("market entry for MENA  ·  press start", W / 2, H - 34); g.textAlign = "left";
      g.font = "600 22px 'Space Grotesk', sans-serif"; g.fillStyle = "#d4ff3a"; g.fillText("CH 02", 30, 44);
    } else if (p.live && flip > 0.4) {
      const gr = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 420); gr.addColorStop(0, "#c2481c"); gr.addColorStop(0.55, "#2a120a"); gr.addColorStop(1, "#060403"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // orbiting app glyphs
      for (let k = 0; k < 6; k++) { const a = t * 0.7 + k / 6 * Math.PI * 2, x = W / 2 + Math.cos(a) * 190, y = H / 2 + Math.sin(a) * 70;
        g.fillStyle = `rgba(214,220,230,${0.35 + 0.35 * Math.sin(a)})`; g.beginPath(); g.roundRect(x - 22, y - 22, 44, 44, 10); g.fill(); }
      g.fillStyle = "#fff"; g.font = "800 54px Syne, sans-serif"; g.textAlign = "center"; g.fillText("AURA-VISION", W / 2, H / 2 + 24);
      g.font = "500 22px 'Space Grotesk', sans-serif"; g.fillStyle = "rgba(230,232,255,.85)"; g.fillText("advisory ERP  ·  press start", W / 2, H / 2 + 70); g.textAlign = "left";
      g.font = "600 22px 'Space Grotesk', sans-serif"; g.fillStyle = "#d4ff3a"; g.fillText("CH 01", 30, 44);
    } else {
      const img = g.createImageData(W / 2, H / 2);
      for (let k = 0; k < img.data.length; k += 4) { const v = Math.random() * 255; img.data[k] = v * 0.9; img.data[k + 1] = v * 0.9; img.data[k + 2] = v; img.data[k + 3] = 255; }
      const tmp = document.createElement("canvas"); tmp.width = W / 2; tmp.height = H / 2; tmp.getContext("2d").putImageData(img, 0, 0);
      g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, W, H);
      g.fillStyle = "rgba(12,11,12,.55)"; g.fillRect(0, H / 2 - 60, W, 120);
      g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 46px 'Space Grotesk', sans-serif"; g.fillText(p.live ? "TUNING" : "IN THE LAB", W / 2, H / 2 + 4);
      g.font = "600 22px 'Space Grotesk', sans-serif"; g.fillStyle = "#d6dce6"; g.fillText(p.live ? "" : `CH ${p.ch}  ·  LOADING ${Math.round(p.load * 100)}%`, W / 2, H / 2 + 42); g.textAlign = "left";
    }
    for (let y = 0; y < H; y += 3) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, W, 1); }
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
    scrT.needsUpdate = true;
  }

  /* ---- post ---- */
  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.6, 0.78)); composer.addPass(new OutputPass());
  let narrow = false;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; narrow = w / h < 0.8; cam.fov = narrow ? 52 : w / h < 1.2 ? 42 : 34; cam.updateProjectionMatrix(); }
  addEventListener("resize", resize); resize();

  /* ---- state ---- */
  let sel = 0, spin = 0, spinTo = 0, flipT = 0, zoomT = -1, clock = 0;
  const mouse = { x: 0, y: 0 }; addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
  const ray = new THREE.Raycaster();
  canvas.addEventListener("click", e => {
    ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), cam);
    const hit = ray.intersectObjects(cards.map(c => c.m))[0]; if (hit) api.select(cards.findIndex(c => c.m === hit.object));
    else if (ray.intersectObject(tv, true)[0] && PROJECTS[sel].live) api.start();
  });
  const api = {
    select(i) { sel = (i + PROJECTS.length) % PROJECTS.length; spinTo = -sel / PROJECTS.length * Math.PI * 2; flipT = 0; onSelect?.(PROJECTS[sel], sel); },
    next() { api.select(sel + 1); }, prev() { api.select(sel - 1); },
    start() { if (!PROJECTS[sel].live || zoomT >= 0) return; zoomT = 0; },
    render: t => step(t), get sel() { return sel; }, onZoomed: null
  };

  let last = performance.now();
  function step(fixed) {
    const now = performance.now(), dt = fixed != null ? 1 / 30 : Math.min(0.05, (now - last) / 1000); last = now;
    clock = fixed != null ? fixed : clock + dt; const t = clock;
    spin += (spinTo - spin) * (1 - Math.exp(-4 * dt)); flipT += dt;
    // camera: drift, parallax, and the push into the screen on start
    let z = camHome.z + (narrow ? 3.2 : 0), y = camHome.y + (narrow ? 0.9 : 0), x = 0;
    if (zoomT >= 0) { zoomT += dt; const k = Math.min(1, zoomT / 1.3), e = k * k * k; z = THREE.MathUtils.lerp(z, 1.35, e); y = THREE.MathUtils.lerp(y, 0.06, e); x = THREE.MathUtils.lerp(0, -0.28, e);
      if (zoomT > 1.3 && api.onZoomed) { const f = api.onZoomed; api.onZoomed = null; f(PROJECTS[sel]); } }
    cam.position.set(x + Math.sin(t * 0.2) * 0.12 + mouse.x * 0.4 * (zoomT < 0), y + Math.sin(t * 0.27) * 0.06 - mouse.y * 0.2 * (zoomT < 0), z);
    const lx = narrow ? 0 : -1.35 * (1 - Math.min(1, Math.max(0, zoomT) / 1.3));
    cam.lookAt(x * 0.9 + lx, zoomT >= 0 ? 0.06 : 0.05, 0);
    tv.rotation.y = -0.22 + mouse.x * 0.18 + Math.sin(t * 0.3) * 0.04; tv.rotation.x = 0.05 + mouse.y * 0.08; tv.position.y = Math.sin(t * 0.8) * 0.05;
    dial.rotation.y = spin * 0.6;
    // cards on a tilted ring, the selected one swings to the front
    cards.forEach((cd, i) => {
      const a = cd.a + spin + Math.PI / 2 + 1.05;
      const R = narrow ? 2.0 : 3.1, rx = Math.cos(a) * R, rz = Math.sin(a) * R * 0.55, ry = Math.sin(a * 2 + t * 0.5) * 0.12 + (narrow ? -1.55 : -0.2);
      cd.m.position.set(rx, ry + (narrow ? 0 : -0.35 * Math.cos(a)), rz + 0.3);
      cd.m.lookAt(cam.position.x, cd.m.position.y, cam.position.z); cd.m.rotateZ(Math.sin(t * 0.6 + i) * 0.05);
      const front = i === sel; const s = front ? 1.15 : 0.82; cd.m.scale.setScalar(cd.m.scale.x + (s - cd.m.scale.x) * 0.15);
      cd.m.material.opacity = front ? 1 : 0.55 + 0.35 * (rz > 0);
      drawCard(cd, t, front);
    });
    drawScreen(t, PROJECTS[sel], flipT);
    rays.material.uniforms.uT.value = t; dome.material.uniforms.uT.value = t;
    composer.render();
  }
  function loop() { step(); requestAnimationFrame(loop); }
  if (!manual) requestAnimationFrame(loop);
  return api;
}
