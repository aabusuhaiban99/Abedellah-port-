/* AURA-VISION: Vega's workshop. Vega hovers behind a dark desk, assembling a gold holographic piece,
   with sparks, side holograms and a lamp. When the visitor arrives he looks up, waves, and hands over. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Guide, makeEnv } from "../../assets/js/guide.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ar = () => document.documentElement.lang === "ar";
const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export function startDesk(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  const dpr = Math.min(devicePixelRatio, opts.dpr || 1.75);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050506);
  scene.fog = new THREE.FogExp2(0x08090a, 0.045);
  // deep space behind the workshop: nebula dome, stars and light rays
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uT; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 p = vP * 3.; float f = n(p)*.55 + n(p*2.1)*.3 + n(p*4.3)*.15;
        vec3 c = mix(vec3(.012,.012,.015), vec3(.06,.06,.07), smoothstep(.35,.85,f));
        c += vec3(.10,.10,.12) * pow(max(0., 1. - length(vP.xy - vec2(.2,.15))*1.3), 3.);
        c += vec3(.02,.10,.18) * pow(max(0., 1. - length(vP.xy + vec2(.5,.2))*1.6), 3.) * .7;
        gl_FragColor = vec4(c, 1.); }` }));
  scene.add(dome);
  { const N = 1800, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const v = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(25 + Math.random() * 30); p.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe3ff, size: 0.06, transparent: true, opacity: .85, depthWrite: false, fog: false }))); }
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float a = atan(p.y,p.x), r = length(p);
      float k = pow(.5+.5*sin(a*22.+uT*.2),12.)*.45 + pow(.5+.5*sin(a*7.-uT*.12),18.)*.5; k *= smoothstep(.5,.06,r)*smoothstep(0.,.1,r);
      vec3 c = mix(vec3(1.,.5,.22), vec3(.45,.72,1.), .5+.5*sin(a*2.)); gl_FragColor = vec4(c*k*.3, 1.); }` }));
  rays.position.set(0.2, 1.6, -3.2); scene.add(rays);
  const env = makeEnv(renderer);
  scene.environment = env;

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 80);
  const camHome = V(0.35, 1.62, 4.7), look = V(-0.78, 1.18, 0.2);

  /* ---- light ---- */
  scene.add(new THREE.HemisphereLight(0xcfd4ff, 0x0c0d10, 0.3));
  const key = new THREE.SpotLight(0xf2f0ff, 4.5, 7, 0.5, 0.7, 1.6); key.position.set(-0.6, 3.0, 0.9); key.target.position.set(0, 0.95, 0.35);
  scene.add(key, key.target);
  { const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.4, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(1. - abs(dot(vN, vV)), 1.6); float fall = smoothstep(0., .9, vUv.y) * smoothstep(1., .55, vUv.y);
        gl_FragColor = vec4(vec3(1.,.58,.32) * (1. - edge) * fall * .07, 1.); }` }));
    cone.position.set(-0.3, 2.05, 0.65); cone.rotation.z = -0.16; scene.add(cone);
    const N = 260, pos = new Float32Array(N * 3), sp = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos.set([(Math.random() - .5) * 1.8 - 0.2, 0.9 + Math.random() * 2.1, (Math.random() - .5) * 1.2 + 0.5], i * 3); sp[i] = 0.02 + Math.random() * 0.05; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xdfe3ea, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust); scene.userData.dust = { dg, pos, sp, N }; }
  const rim = new THREE.PointLight(0x6f9bff, 6, 6, 1.8); rim.position.set(0.9, 1.9, -1.1); scene.add(rim);
  const work = new THREE.PointLight(0xffa46b, 1.4, 1.6, 1.6); scene.add(work);

  /* ---- floor: dark, faintly reflective, with a fading gold grid ---- */
  const floorMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; varying vec3 vW;
      float line(float x, float w){ float f = abs(fract(x) - .5); return smoothstep(w, 0., .5 - f); }
      void main(){
        float r = length(vW.xz - vec2(0., .3));
        float g = max(line(vW.x * 2., .02), line(vW.z * 2., .02));
        float fade = exp(-r * .55);
        vec3 base = vec3(.012,.013,.03) + vec3(.07,.07,.085) * exp(-r * 1.4);
        vec3 col = base + vec3(.38,.52,.9) * g * fade * .3;
        col += vec3(.9,.36,.12) * exp(-pow(length((vW.xz - vec2(0., .5)) * vec2(.9, 1.6)), 2.) * 1.2) * .35;
        col += vec3(.2,.7,.9) * exp(-pow(abs(vW.z - .82) * 9., 2.)) * exp(-abs(vW.x) * 1.2) * .12;
        float pulse = smoothstep(.04, 0., abs(r - mod(uT * .35, 6.)));
        col += vec3(.45,.85,1.) * pulse * fade * .3;
        gl_FragColor = vec4(col, 1.); }`
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat); floor.rotation.x = -Math.PI / 2; scene.add(floor);

  /* ---- the desk ---- */
  const deskMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1e24, roughness: 0.22, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.1, iridescence: 0.35, iridescenceIOR: 1.4 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 3.0), toneMapped: false });
  const limeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 2.6, 0.5), toneMapped: false });
  const goldMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.8, 3.2), toneMapped: false });
  const desk = new THREE.Group(); desk.position.set(0, 0, 0.48); scene.add(desk);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.055, 0.62), deskMat); top.position.y = 0.9; desk.add(top);
  const inlay = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.006, 0.006), goldMat); inlay.position.set(0, 0.905, 0.312); desk.add(inlay);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.88, 0.5), deskMat); leg.position.set(sx * 0.86, 0.44, 0); desk.add(leg);
    const ln = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.86, 0.006), goldMat); ln.position.set(sx * 0.86, 0.44, 0.252); desk.add(ln);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.4, 0.02), deskMat); back.position.set(0, 0.62, -0.22); desk.add(back);
  // light strips: a cyan line under the top edge and a short lime status bar, like a control desk
  { const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.004, 0.004), cyanMat); s1.position.set(0, 0.868, 0.3); desk.add(s1);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.004), limeMat); s2.position.set(-0.7, 0.884, 0.313); desk.add(s2);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.6), cyanMat); e.position.set(sx * 0.948, 0.9, 0); desk.add(e); } }

  // blueprint etched into the desk top: lines that light up
  const bpCanvas = document.createElement("canvas"); bpCanvas.width = 1024; bpCanvas.height = 340;
  const bp = bpCanvas.getContext("2d");
  const bpTex = new THREE.CanvasTexture(bpCanvas); bpTex.colorSpace = THREE.SRGBColorSpace;
  const bpMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.56), new THREE.MeshBasicMaterial({ map: bpTex, ...ADD, opacity: 0.9, toneMapped: false }));
  bpMesh.rotation.x = -Math.PI / 2; bpMesh.position.set(0, 0.929, 0); desk.add(bpMesh);
  function drawBlueprint(t) {
    bp.clearRect(0, 0, 1024, 340);
    bp.strokeStyle = "rgba(200,206,216,.25)"; bp.lineWidth = 1;
    for (let x = 20; x < 1024; x += 40) { bp.beginPath(); bp.moveTo(x, 10); bp.lineTo(x, 330); bp.stroke(); }
    for (let y = 10; y < 340; y += 40) { bp.beginPath(); bp.moveTo(10, y); bp.lineTo(1014, y); bp.stroke(); }
    // modules as nodes linked by threads: the cross-app idea, etched in the desk
    const nodes = [[170, 110], [320, 230], [512, 150], [700, 230], [850, 110], [512, 290]];
    bp.strokeStyle = "rgba(120,220,255,.7)"; bp.lineWidth = 2;
    const pairs = [[0, 2], [1, 2], [2, 3], [2, 4], [2, 5], [0, 1], [3, 4]];
    pairs.forEach(([a, b], i) => {
      const k = (Math.sin(t * 1.2 + i) + 1) / 2;
      bp.globalAlpha = 0.25 + k * 0.6;
      bp.beginPath(); bp.moveTo(...nodes[a]); bp.lineTo(...nodes[b]); bp.stroke();
    });
    bp.globalAlpha = 1;
    nodes.forEach(([x, y], i) => {
      bp.fillStyle = i === 2 ? "rgba(212,255,58,.95)" : "rgba(200,206,216,.85)";
      bp.beginPath(); bp.arc(x, y, i === 2 ? 9 : 6, 0, Math.PI * 2); bp.fill();
      bp.strokeStyle = "rgba(200,206,216,.45)"; bp.beginPath(); bp.arc(x, y, 18 + Math.sin(t * 2 + i) * 3, 0, Math.PI * 2); bp.stroke();
    });
    bpTex.needsUpdate = true;
  }

  /* ---- the lamp: a thin gold arc with a warm head ---- */
  const lamp = new THREE.Group(); lamp.position.set(0.74, 0.925, 0.12); lamp.rotation.y = Math.PI; desk.add(lamp);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.018, 32), deskMat); lamp.add(base);
  const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0.05, 0.62, -0.08), V(0.34, 0.5, 0.05));
  lamp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.007, 8), new THREE.MeshStandardMaterial({ color: 0xcfd3de, metalness: 1, roughness: 0.2 })));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8eaf2, metalness: 0.2, roughness: 0.3, side: THREE.DoubleSide }));
  shade.position.set(0.34, 0.47, 0.05); lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 4), toneMapped: false }));
  bulb.position.set(0.34, 0.44, 0.05); lamp.add(bulb);
  const lampLight = new THREE.SpotLight(0xe6e8ff, 1.6, 1.6, 0.9, 0.8, 1.4); lampLight.position.set(0.34, 0.44, 0.05);
  lampLight.target.position.set(0.4, -0.1, 0.1); lamp.add(lampLight, lampLight.target);
  // the cone of lamp light
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 40, 1, true),
    new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { uA: { value: 0.16 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.8) * uA; gl_FragColor = vec4(vec3(.85,.88,.95) * a, a); }` }));
  shaft.position.set(0.34, 0.22, 0.05); lamp.add(shaft);

  /* ---- Vega ---- */
  const vega = new Guide({ env });
  vega.homeYaw = 0; vega.yaw = 0; vega.root.rotation.y = 0;
  vega.pos.set(0, 0, -0.08); vega.goal.copy(vega.pos);
  scene.add(vega.root);

  /* ---- the piece he is crafting: a gold lattice around a core, with panels docking into it ---- */
  const piece = new THREE.Group(); piece.position.set(0, 1.2, 0.33); scene.add(piece);
  const lattice = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.085, 1)),
    new THREE.LineBasicMaterial({ color: new THREE.Color(1.3, 1.1, 3.0), toneMapped: false, transparent: true, opacity: 0.95 }));
  piece.add(lattice);
  const outer = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.13, 0)),
    new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 1.6, 2.2), toneMapped: false, transparent: true, opacity: 0.55 }));
  piece.add(outer);
  const coreM = new THREE.Mesh(new THREE.SphereGeometry(0.028, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.4, 1.0), toneMapped: false }));
  piece.add(coreM);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.ShaderMaterial({ ...ADD, uniforms: { uA: { value: 0.7 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uA; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float g=pow(max(0.,1.-d),3.)*uA; gl_FragColor=vec4(vec3(.45,.58,.9)*g,g); }` }));
  piece.add(halo);
  // little panels orbiting and docking in
  const tiles = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.034), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.6, 1.8), ...ADD, opacity: 0.55, side: THREE.DoubleSide, toneMapped: false }));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.05, 0.034)), new THREE.LineBasicMaterial({ color: new THREE.Color(0.8, 2.0, 2.6), toneMapped: false }));
    m.add(edge); piece.add(m); tiles.push({ m, ph: i / 6 * Math.PI * 2, tilt: (i % 3 - 1) * 0.5 });
  }

  /* ---- holograms floating either side: real-looking charts ---- */
  function holo(w, h, draw) {
    const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d"); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, ...ADD, opacity: 0.95, side: THREE.DoubleSide, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    return { m, update: t => { g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, t); tex.needsUpdate = true; } };
  }
  const frame = (g, W, H, title) => {
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "rgba(40,44,52,.42)"); bg.addColorStop(1, "rgba(10,40,90,.30)"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(140,220,255,.28)"; g.lineWidth = 1.5; g.strokeRect(1, 1, W - 2, H - 2);
    g.strokeStyle = "rgba(160,235,255,.95)"; g.lineWidth = 3; const c = 22;
    [[2, 2, 1, 1], [W - 2, 2, -1, 1], [2, H - 2, 1, -1], [W - 2, H - 2, -1, -1]].forEach(([x, y, dx, dy]) => { g.beginPath(); g.moveTo(x + dx * c, y); g.lineTo(x, y); g.lineTo(x, y + dy * c); g.stroke(); });
    g.fillStyle = "rgba(160,235,255,.35)"; g.fillRect(18, 48, W - 36, 1.5);
    g.fillStyle = "rgba(212,255,58,.95)"; g.beginPath(); g.arc(W - 26, 30, 5, 0, 7); g.fill();
    g.fillStyle = "rgba(236,238,242,.95)"; g.font = `600 22px "Space Grotesk", "Plex Arabic", sans-serif`;
    if (ar()) { g.textAlign = "right"; g.direction = "rtl"; g.fillText(title, W - 18, 34); g.textAlign = "left"; g.direction = "ltr"; } else g.fillText(title, 18, 34);
    for (let y = 0; y < H; y += 4) { g.fillStyle = "rgba(140,200,255,.04)"; g.fillRect(0, y, W, 1); }
  };
  const hL = holo(0.5, 0.32, (g, W, H, t) => {
    frame(g, W, H, ar() ? "الذمم حسب العمر" : "Receivables by age");
    const bars = [0.85, 0.6, 0.38, 0.72, 0.25];
    bars.forEach((b, i) => {
      const k = Math.min(1, Math.max(0, (t * 0.6 - i * 0.12) % 3));
      const bh = (H - 90) * b * Math.min(1, k * 1.4);
      const gr = g.createLinearGradient(0, H - 30 - bh, 0, H - 30); if (i === 3) { gr.addColorStop(0, "rgba(212,255,58,1)"); gr.addColorStop(1, "rgba(212,255,58,.15)"); } else { gr.addColorStop(0, "rgba(214,220,230,.95)"); gr.addColorStop(1, "rgba(120,130,150,.12)"); }
      g.fillStyle = gr; g.fillRect(40 + i * 88, H - 30 - bh, 52, bh);
      g.fillStyle = "rgba(242,243,245,.85)"; g.font = `600 16px "Space Grotesk", sans-serif`; g.fillText(String(Math.round(b * 400)) + "k", 40 + i * 88, H - 38 - bh);
    });
  });
  const hR = holo(0.46, 0.3, (g, W, H, t) => {
    frame(g, W, H, ar() ? "النقد خلال 90 يوماً" : "Cash, next 90 days");
    g.strokeStyle = "rgba(120,230,255,.95)"; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= 440; x += 8) {
      const y = H - 60 - (Math.sin(x * 0.02 + t * 0.8) * 22 + x * 0.18);
      x ? g.lineTo(30 + x, y) : g.moveTo(30 + x, y);
    }
    g.lineTo(470, H - 30); g.lineTo(30, H - 30); g.closePath(); const fillg = g.createLinearGradient(0, 60, 0, H); fillg.addColorStop(0, "rgba(120,230,255,.35)"); fillg.addColorStop(1, "rgba(120,230,255,0)"); g.fillStyle = fillg; g.fill();
    g.beginPath(); for (let x = 0; x <= 440; x += 8) { const y = H - 60 - (Math.sin(x * 0.02 + t * 0.8) * 22 + x * 0.18); x ? g.lineTo(30 + x, y) : g.moveTo(30 + x, y); } g.stroke();
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(200,206,216,.5)"; g.beginPath(); g.moveTo(30, H - 70); g.lineTo(470, H - 70); g.stroke(); g.setLineDash([]);
  });
  const hT = holo(0.34, 0.22, (g, W, H, t) => {
    frame(g, W, H, ar() ? "سلامة البيانات" : "Data health");
    const p = 0.62 + 0.18 * Math.sin(t * 0.5);
    g.lineWidth = 16; g.strokeStyle = "rgba(200,206,216,.2)"; g.beginPath(); g.arc(W / 2, H / 2 + 20, 70, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(212,255,58,.95)"; g.beginPath(); g.arc(W / 2, H / 2 + 20, 70, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(242,243,245,.95)"; g.font = "700 44px \"Space Grotesk\", sans-serif"; g.textAlign = "center"; g.fillText(Math.round(p * 100), W / 2, H / 2 + 34); g.textAlign = "left";
  });
  hL.m.position.set(-0.62, 1.38, 0.18); hL.m.rotation.y = 0.55;
  hR.m.position.set(0.66, 1.42, 0.12); hR.m.rotation.y = -0.6;
  hT.m.position.set(0.42, 1.98, -0.45); hT.m.rotation.set(0.08, -0.25, 0);
  scene.add(hL.m, hR.m, hT.m);
  const holos = [hL, hR, hT];

  /* ---- sparks from the work ---- */
  const NS = 260, sp = new Float32Array(NS * 3), sv = new Float32Array(NS * 3), sl = new Float32Array(NS);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sGeo.setAttribute("life", new THREE.BufferAttribute(sl, 1));
  const sMat = new THREE.ShaderMaterial({ ...ADD, uniforms: { uS: { value: 26 * dpr } },
    vertexShader: `attribute float life; varying float vL; uniform float uS; void main(){ vL = life; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = uS * (.35 + life) / -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vL; void main(){ float d = length(gl_PointCoord-.5)*2.; float a = pow(max(0.,1.-d),2.) * vL; gl_FragColor = vec4(vec3(.75+.25*vL,.75+.25*vL,1.)*a*1.6, a); }` });
  const sparks = new THREE.Points(sGeo, sMat); sparks.frustumCulled = false; scene.add(sparks);
  let sNext = 0;
  function emit(p, n) {
    for (let k = 0; k < n; k++) {
      const i = sNext++ % NS;
      sp[i * 3] = p.x; sp[i * 3 + 1] = p.y; sp[i * 3 + 2] = p.z;
      const a = Math.random() * Math.PI * 2, s = 0.25 + Math.random() * 0.7;
      sv[i * 3] = Math.cos(a) * s * 0.6; sv[i * 3 + 1] = 0.3 + Math.random() * 0.9; sv[i * 3 + 2] = Math.sin(a) * s * 0.6;
      sl[i] = 1;
    }
  }

  /* ---- dust in the light ---- */
  const ND = 500, dp = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { dp[i * 3] = (Math.random() - 0.5) * 5; dp[i * 3 + 1] = Math.random() * 3.2; dp[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xd8dce4, size: 0.008, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* ---- far back: a dim arc of case-room screens, the theater remembered ---- */
  const arc = new THREE.Group(); scene.add(arc);
  for (let i = 0; i < 0; i++) {
    const a = (i - 4) * 0.19 + 0.55, r = 8;
    const g = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.95, 0.6)), new THREE.LineBasicMaterial({ color: 0x5a3c18, transparent: true, opacity: 0.28 }));
    g.position.set(Math.sin(a) * r, 1.9 + (i % 2) * 0.72, -Math.cos(a) * r + 1); g.lookAt(0, 1.9, 1); arc.add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), new THREE.MeshBasicMaterial({ color: 0x120b04, transparent: true, opacity: 0.7 }));
    f.position.copy(g.position); f.quaternion.copy(g.quaternion); arc.add(f);
  }

  /* ---- post ---- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.55, 0.82); composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let narrow = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    cam.aspect = w / h;
    // keep the desk framed on narrow screens
    cam.fov = w / h < 0.8 ? 44 : w / h < 1.2 ? 36 : 29;
    narrow = w / h < 0.8;
    cam.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  /* ---- state: crafting until greeted ---- */
  let mode = "craft", greetT = -1;
  const mouse = { x: 0, y: 0 };
  addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });

  const api = {
    greet() { if (greetT >= 0) return; greetT = clockT; mode = "face"; vega.wave(2.4); setTimeout(() => vega.talk(2.6), 900); },
    work() { mode = "craft"; greetT = -1; },
    talk(s) { vega.talk(s); },
    render: (t) => step(t),
    get t() { return clockT; }
  };

  let clockT = 0, last = performance.now(), sparkAcc = 0, stopped = false;
  function step(fixedT) {
    const now = performance.now();
    const dt = fixedT != null ? 1 / 30 : Math.min(0.05, (now - last) / 1000); last = now;
    clockT = fixedT != null ? fixedT : clockT + dt;
    const t = clockT;

    // camera: slow drift and a little parallax from the pointer
    const greetK = greetT >= 0 ? Math.min(1, (t - greetT) / 1.6) : 0;
    const ease = greetK * greetK * (3 - 2 * greetK);
    cam.position.set((narrow ? 0 : camHome.x) + Math.sin(t * 0.13) * 0.12 + mouse.x * 0.25 - ease * 0.35, camHome.y + Math.sin(t * 0.17) * 0.04 - mouse.y * 0.1 - ease * 0.05, camHome.z + (narrow ? 1.9 : 0) - ease * 0.55);
    cam.lookAt(narrow ? 0 : look.x + ease * 0.25, (narrow ? 0.42 : look.y) + ease * 0.12, look.z);

    // Vega
    const tgt = piece.position;
    vega.update(dt, { mode, target: mode === "craft" ? tgt : null, cam: cam.position });

    // the piece
    lattice.rotation.y = t * 0.6; lattice.rotation.x = t * 0.23; outer.rotation.y = -t * 0.3; outer.rotation.z = t * 0.17;
    coreM.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
    halo.lookAt(cam.position);
    tiles.forEach((tl, i) => {
      const cyc = ((t * 0.18 + i / 6) % 1);
      const r = 0.24 - Math.pow(cyc, 2) * 0.13;
      const a = tl.ph + t * 0.7;
      tl.m.position.set(Math.cos(a) * r, Math.sin(a * 1.3) * 0.05 + tl.tilt * 0.05, Math.sin(a) * r);
      tl.m.lookAt(0, 0, 0);
      tl.m.material.opacity = 0.2 + 0.5 * (1 - cyc);
      if (cyc > 0.97 && mode === "craft") emit(piece.position.clone().add(tl.m.position.clone().multiplyScalar(0.5)), 2);
    });
    work.position.copy(piece.position); work.intensity = 1.1 + Math.sin(t * 9) * 0.25 + Math.random() * 0.3;

    // sparks: welding flicker while crafting
    if (mode === "craft") {
      sparkAcc += dt * 34;
      while (sparkAcc > 1) { sparkAcc--; const h = vega.arms[(Math.random() * 2) | 0].tipObj.getWorldPosition(new THREE.Vector3()); emit(h.lerp(piece.position, 0.55), 1); }
    }
    for (let i = 0; i < NS; i++) {
      if (sl[i] <= 0) continue;
      sv[i * 3 + 1] -= 2.4 * dt;
      sp[i * 3] += sv[i * 3] * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt;
      if (sp[i * 3 + 1] < 0.93 && Math.abs(sp[i * 3]) < 0.95 && sp[i * 3 + 2] > 0.17 && sp[i * 3 + 2] < 0.79) { sp[i * 3 + 1] = 0.93; sv[i * 3 + 1] *= -0.35; sv[i * 3] *= 0.6; sv[i * 3 + 2] *= 0.6; }
      sl[i] -= dt * 0.9;
    }
    sGeo.attributes.position.needsUpdate = true; sGeo.attributes.life.needsUpdate = true;

    // dust drifts up slowly
    for (let i = 0; i < ND; i++) { dp[i * 3 + 1] += dt * 0.03; if (dp[i * 3 + 1] > 3.2) dp[i * 3 + 1] = 0; }
    dGeo.attributes.position.needsUpdate = true;

    holos.forEach((h, i) => { h.update(t); h.m.position.y += Math.sin(t * 0.8 + i * 2) * 0.0006; });
    drawBlueprint(t);
    floorMat.uniforms.uT.value = t; rays.material.uniforms.uT.value = t;
    { const d = scene.userData.dust; if (d) { for (let i = 0; i < d.N; i++) { let y = d.pos[i * 3 + 1] + d.sp[i] * 0.016; if (y > 3) y = 0.9; d.pos[i * 3 + 1] = y; d.pos[i * 3] += Math.sin(t * 0.7 + i) * 0.0004; } d.dg.attributes.position.needsUpdate = true; } }
    composer.render();
  }
  function loop() { if (stopped) return; step(); requestAnimationFrame(loop); }
  if (!opts.manual) requestAnimationFrame(loop);
  api.stop = () => { stopped = true; };
  return api;
}
