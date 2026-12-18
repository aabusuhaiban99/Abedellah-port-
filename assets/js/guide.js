/* Vega: the guide. An original hovering android built from code, so every joint can be driven:
   it turns to the screens, points, presents with an open hand, waves, and "talks" with a light bar.
   Front faces +z. The same class drives the big figure in the Theater and the small one on the main page. */
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const DOWN = V(0, -1, 0);

/* A small warm studio, baked into an environment map so the metal and ceramic have something to reflect. */
export function makeEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a0705, side: THREE.BackSide })));
  const panel = (c, w, h, p) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    m.position.copy(p); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(new THREE.Color(7, 5, 2.6), 7, 2.2, V(0, 7.5, 1.5));     // warm key above
  panel(new THREE.Color(2.6, 1.6, 0.7), 9, 3, V(-6.5, 2, -4));    // the screens, warm
  panel(new THREE.Color(2.2, 1.4, 0.6), 9, 3, V(6.5, 2, -4));
  panel(new THREE.Color(0.7, 1.0, 1.5), 3, 4, V(5, 3, 5));        // a cool rim
  panel(new THREE.Color(1.3, 1.1, 0.9), 6, 2, V(0, 1.5, 7.5));    // soft front fill
  const tex = pm.fromScene(s, 0.035).texture; pm.dispose();
  return tex;
}

function materials(env) {
  const e = { envMap: env || null };
  return {
    ivory: new THREE.MeshPhysicalMaterial({ ...e, color: 0xe8e0d2, roughness: 0.3, metalness: 0.04, clearcoat: 0.9, clearcoatRoughness: 0.18, envMapIntensity: 1.0 }),
    gun: new THREE.MeshPhysicalMaterial({ ...e, color: 0x2a251f, roughness: 0.32, metalness: 0.88, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 1.25 }),
    dark: new THREE.MeshStandardMaterial({ ...e, color: 0x15120f, roughness: 0.55, metalness: 0.6, envMapIntensity: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ ...e, color: 0xd29a3e, roughness: 0.2, metalness: 1, envMapIntensity: 1.5 }),
    glass: new THREE.MeshPhysicalMaterial({ ...e, color: 0x050404, roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.7), toneMapped: false }),
    eye: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.75, 0.95), toneMapped: false }),
    core: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.0, 0.85), toneMapped: false })
  };
}

function lathe(points, segs = 40) { return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segs); }
function mesh(geo, mat, p, parent) { const m = new THREE.Mesh(geo, mat); if (p) m.position.copy(p); if (parent) parent.add(m); return m; }
function ring(r, t, mat, y, parent, rx = Math.PI / 2) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 48), mat); m.rotation.x = rx; m.position.y = y; parent.add(m); return m; }

/* Additive beam from the fingertip to a screen, with light travelling along it. */
const BEAM_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const BEAM_FRAG = `uniform float uT, uA; uniform vec3 uC; varying vec2 vUv;
  void main(){ float across = 1.0 - abs(vUv.x - 0.5) * 2.0; across = pow(across, 3.0);
    float along = smoothstep(0.0, 0.08, vUv.y) * (0.35 + 0.65 * smoothstep(1.0, 0.6, vUv.y));
    float pulse = 0.55 + 0.45 * sin(vUv.y * 40.0 - uT * 9.0);
    gl_FragColor = vec4(uC * across * along * pulse * uA, 1.0); }`;
const GLOW_FRAG = `uniform vec3 uC; uniform float uA; varying vec2 vUv;
  void main(){ float d = length(vUv - 0.5) * 2.0; float g = pow(max(0.0, 1.0 - d), 2.2); gl_FragColor = vec4(uC * g * uA, 1.0); }`;

export class Guide {
  constructor({ env, lite = false } = {}) {
    const M = this.M = materials(env);
    this.lite = lite;
    const root = this.root = new THREE.Group();
    const body = this.body = new THREE.Group(); root.add(body);
    this.t = 0; this.talkUntil = 0; this.waveUntil = 0; this.nodT = -9; this.blinkAt = 2;
    this.pos = V(0, 0, 0); this.goal = V(0, 0, 0); this.vel = V(0, 0, 0);
    this.yaw = Math.PI; this.tint = new THREE.Color(1, 1, 1); this.tintTo = new THREE.Color(1, 1, 1);

    /* ---- lower body: a hovering pod with a thruster ---- */
    const hips = this.hips = new THREE.Group(); hips.position.y = 0.8; body.add(hips);
    mesh(lathe([[0, -0.36], [0.045, -0.36], [0.085, -0.32], [0.12, -0.22], [0.148, -0.1], [0.158, -0.01], [0.148, 0.05], [0.1, 0.085], [0, 0.085]]), M.ivory, null, hips);
    mesh(lathe([[0.0, -0.39], [0.052, -0.39], [0.066, -0.365], [0.06, -0.33], [0, -0.33]]), M.gun, null, hips);
    ring(0.158, 0.006, M.gold, -0.01, hips);
    ring(0.118, 0.0045, M.gold, -0.22, hips);
    this.thruster = mesh(new THREE.CircleGeometry(0.05, 32), M.glow, V(0, -0.395, 0), hips); this.thruster.rotation.x = Math.PI / 2;
    ring(0.06, 0.005, M.glow, -0.392, hips);
    // panel seams down the front of the pod
    for (const sx of [-1, 1]) { const s = mesh(new THREE.BoxGeometry(0.004, 0.24, 0.004), M.dark, V(sx * 0.055, -0.16, 0.134), hips); s.rotation.x = -0.2; }

    /* ---- waist: a flexible spine of rings ---- */
    for (let i = 0; i < 3; i++) ring(0.078 + i * 0.006, 0.017, i % 2 ? M.gun : M.dark, 0.105 + i * 0.033, hips);

    /* ---- torso ---- */
    const torso = this.torso = new THREE.Group(); torso.position.y = 0.22; hips.add(torso);
    const chest = mesh(lathe([[0, 0.0], [0.085, 0.005], [0.108, 0.06], [0.142, 0.17], [0.188, 0.3], [0.212, 0.39], [0.2, 0.46], [0.12, 0.52], [0, 0.53]], 48), M.ivory, null, torso);
    chest.scale.set(1, 1, 0.66);
    // chest seams
    for (const sx of [-1, 1]) { const seam = mesh(new THREE.TorusGeometry(0.16, 0.0025, 4, 24, 0.9), M.dark, V(sx * 0.0, 0.33, 0.0), torso); seam.rotation.set(0, sx > 0 ? 0.25 : Math.PI - 0.25, sx * 0.0); seam.scale.set(1, 0.55, 0.85); }
    // dark sternum plate and the core
    const plate = mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.2, 6, 1), M.dark, V(0, 0.27, 0.112), torso); plate.rotation.x = Math.PI / 2; plate.scale.set(1, 0.12, 1);
    this.core = mesh(new THREE.CircleGeometry(0.026, 32), M.core, V(0, 0.255, 0.131), torso);
    this.coreRing = ring(0.045, 0.005, M.gold, 0, torso, 0); this.coreRing.position.set(0, 0.255, 0.13);
    this.coreArc = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.003, 6, 40, Math.PI * 1.3), M.glow); this.coreArc.position.set(0, 0.255, 0.131); torso.add(this.coreArc);
    // light strips across the ribs
    for (const sx of [-1, 1]) {
      const strip = mesh(new THREE.CapsuleGeometry(0.0035, 0.09, 4, 8), M.glow, V(sx * 0.105, 0.17, 0.088), torso);
      strip.rotation.z = -sx * 0.55; strip.rotation.y = sx * 0.5;
    }
    ring(0.09, 0.009, M.gold, 0.505, torso);
    // back unit
    const pack = mesh(new THREE.CapsuleGeometry(0.07, 0.1, 6, 20), M.ivory, V(0, 0.31, -0.1), torso); pack.scale.set(1.35, 1, 0.55);
    mesh(new THREE.BoxGeometry(0.11, 0.004, 0.01), M.gold, V(0, 0.36, -0.141), torso);
    for (const sx of [-1, 1]) { const vent = mesh(new THREE.CapsuleGeometry(0.004, 0.08, 4, 8), M.glow, V(sx * 0.04, 0.29, -0.141), torso); }
    mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 24), M.gold, V(0, 0.22, -0.137), torso);

    /* ---- neck and head ---- */
    const neck = this.neck = new THREE.Group(); neck.position.y = 0.52; torso.add(neck);
    mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.07, 20), M.gun, V(0, 0.03, 0), neck);
    ring(0.04, 0.006, M.gold, 0.03, neck); ring(0.037, 0.005, M.dark, 0.06, neck);
    const head = this.head = new THREE.Group(); head.position.y = 0.06; neck.add(head);
    const HY = 0.125, HR = 0.145, HS = V(0.94, 1.06, 1.0);
    const skull = mesh(new THREE.SphereGeometry(HR, 48, 32), M.ivory, V(0, HY, -0.004), head); skull.scale.copy(HS);
    const visor = mesh(new THREE.SphereGeometry(HR + 0.004, 48, 24, Math.PI / 2 - 1.0, 2.0, 1.02, 0.86), M.glass, V(0, HY, -0.004), head); visor.scale.copy(HS);
    // jaw piece
    const jaw = mesh(new THREE.SphereGeometry(HR * 0.82, 32, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.3), M.gun, V(0, HY - 0.012, 0.004), head); jaw.scale.set(0.98, 1.1, 1.06);
    // eyes sit just inside the visor
    const onFace = (x, y) => { const yy = (y - HY) / HS.y, xx = x / HS.x; return Math.sqrt(Math.max(0, HR * HR - xx * xx - yy * yy)) * HS.z - 0.004 + 0.0015; };
    this.eyes = [-1, 1].map(sx => {
      const x = sx * 0.05, y = HY + 0.02;
      const e = mesh(new THREE.CapsuleGeometry(0.0125, 0.03, 4, 12), M.eye, V(x, y, onFace(x, y)), head);
      e.rotation.z = Math.PI / 2; e.rotation.y = sx * 0.36; e.rotation.order = "YXZ";
      return e;
    });
    // a light bar under the eyes that moves when Vega speaks
    this.mouth = [];
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.0115, y = HY - 0.035;
      const b = mesh(new THREE.BoxGeometry(0.006, 0.012, 0.004), M.eye, V(x, y, onFace(x, y) + 0.001), head);
      b.rotation.y = x * 4.0; this.mouth.push(b);
    }
    for (const sx of [-1, 1]) {
      const ear = mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.034, 28), M.gun, V(sx * 0.14, HY + 0.005, -0.01), head); ear.rotation.z = Math.PI / 2;
      const er = ring(0.033, 0.004, M.gold, 0, head, 0); er.rotation.y = Math.PI / 2; er.position.set(sx * 0.159, HY + 0.005, -0.01);
      const dot = mesh(new THREE.CircleGeometry(0.012, 20), M.glow, V(sx * 0.1595, HY + 0.005, -0.01), head); dot.rotation.y = sx * Math.PI / 2;
    }
    const crest = new THREE.Mesh(new THREE.TorusGeometry(HR * 1.02, 0.004, 6, 40, Math.PI * 0.62), M.gold);
    crest.rotation.set(0, Math.PI / 2, Math.PI / 2 - Math.PI * 0.31); crest.position.set(0, HY, -0.004); crest.scale.copy(HS); head.add(crest);

    /* ---- arms ---- */
    this.arms = [-1, 1].map(side => this.buildArm(side));

    /* ---- light under the pod and a soft shadow on the floor ---- */
    const glowGeo = new THREE.PlaneGeometry(1, 1);
    this.floorGlow = new THREE.Mesh(glowGeo, new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(1.0, 0.62, 0.25) }, uA: { value: 0.55 } },
      vertexShader: BEAM_VERT, fragmentShader: GLOW_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.floorGlow.rotation.x = -Math.PI / 2; this.floorGlow.scale.setScalar(1.3); root.add(this.floorGlow);
    this.shadow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false,
      alphaMap: (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#fff"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c); })() }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.setScalar(0.7); this.shadow.renderOrder = -1; root.add(this.shadow);
    // the thruster cone
    const coneMat = new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(1.0, 0.6, 0.22) }, uT: { value: 0 }, uA: { value: 0.5 } },
      vertexShader: BEAM_VERT, fragmentShader: `uniform vec3 uC; uniform float uT, uA; varying vec2 vUv;
        void main(){ float f = pow(vUv.y, 1.6) * (0.7 + 0.3 * sin(vUv.x * 30.0 + uT * 5.0)); gl_FragColor = vec4(uC * f * uA, 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.3, 32, 1, true), coneMat);
    this.cone.position.y = -0.54; hips.add(this.cone);

    /* ---- pointing beam ---- */
    this.beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color(1.6, 1.05, 0.45) } },
      vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    this.beam.visible = false; this.beam.frustumCulled = false;

    root.traverse(o => { if (o.isMesh) o.castShadow = false; });
    root.rotation.y = this.yaw;
  }

  buildArm(side) {
    const M = this.M;
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.235, 0.43, -0.005); this.torso.add(shoulder);
    mesh(new THREE.SphereGeometry(0.05, 24, 16), M.gun, null, shoulder);
    const pad = mesh(new THREE.SphereGeometry(0.074, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), M.ivory, V(side * 0.012, 0.0, 0), shoulder); pad.rotation.z = -side * 0.42; pad.scale.set(1.05, 0.9, 1);
    ring(0.068, 0.004, M.gold, 0.0, pad, Math.PI / 2);
    const upper = mesh(lathe([[0.0, -0.25], [0.034, -0.25], [0.044, -0.2], [0.048, -0.08], [0.044, -0.03], [0, -0.02]], 28), M.ivory, null, shoulder);
    ring(0.038, 0.004, M.gold, -0.245, shoulder);
    const elbow = new THREE.Group(); elbow.position.y = -0.275; shoulder.add(elbow);
    mesh(new THREE.SphereGeometry(0.036, 20, 14), M.gun, null, elbow);
    mesh(lathe([[0, -0.245], [0.028, -0.245], [0.036, -0.2], [0.042, -0.07], [0.036, -0.02], [0, -0.015]], 28), M.ivory, null, elbow);
    const strip = mesh(new THREE.CapsuleGeometry(0.0035, 0.12, 4, 8), M.glow, V(side * 0.038, -0.12, 0.0), elbow); strip.rotation.z = side * 0.05;
    ring(0.03, 0.005, M.gold, -0.235, elbow);
    const wrist = new THREE.Group(); wrist.position.y = -0.26; elbow.add(wrist);
    mesh(new THREE.SphereGeometry(0.024, 16, 12), M.gun, null, wrist);
    const palm = mesh(new THREE.BoxGeometry(0.062, 0.07, 0.026, 2, 2, 1), M.gun, V(0, -0.045, 0), wrist);
    mesh(new THREE.BoxGeometry(0.048, 0.05, 0.004), M.ivory, V(0, -0.045, 0.0145), wrist);
    mesh(new THREE.BoxGeometry(0.03, 0.004, 0.006), M.gold, V(0, -0.024, 0.0155), wrist); // back-of-hand plate faces +z by default
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group(); f.position.set((i - 1.5) * 0.016, -0.081, 0); wrist.add(f);
      mesh(new THREE.SphereGeometry(0.0085, 10, 8), M.gold, null, f);
      mesh(new THREE.CapsuleGeometry(0.0072, 0.026, 4, 8), M.gun, V(0, -0.02, 0), f);
      const tip = new THREE.Group(); tip.position.y = -0.04; f.add(tip);
      mesh(new THREE.CapsuleGeometry(0.0065, 0.02, 4, 8), M.gun, V(0, -0.015, 0), tip);
      fingers.push({ f, tip, curl: 0.3 });
    }
    const thumb = new THREE.Group(); thumb.position.set(-side * 0.034, -0.04, 0.008); wrist.add(thumb);
    mesh(new THREE.CapsuleGeometry(0.0075, 0.03, 4, 8), M.gun, V(0, -0.02, 0), thumb);
    thumb.rotation.z = side * 0.6;
    const tipObj = new THREE.Object3D(); tipObj.position.set((1 - 1.5) * 0.016, -0.03, 0); fingers[1].tip.add(tipObj);
    return { side, shoulder, elbow, wrist, fingers, thumb, tipObj, q: new THREE.Quaternion(), bend: 0.25, sway: 0, curls: [0.3, 0.3, 0.3, 0.3], wristX: 0, wristY: 0 };
  }

  /* ---- commands ---- */
  talk(seconds) { this.talkUntil = Math.max(this.talkUntil, this.t + seconds); }
  wave(seconds = 2.2) { this.waveUntil = this.t + seconds; }
  nod() { this.nodT = this.t; }
  moveTo(x, z) { this.goal.set(x, 0, z); }
  setTint(color) { this.tintTo.copy(color); }
  headWorld(out = new THREE.Vector3()) { return this.head.localToWorld(out.set(0, 0.26, 0)); }
  get speaking() { return this.t < this.talkUntil; }

  /* ctx: { mode: "idle" | "point" | "present" | "face" | "talk", target: Vector3 | null, cam: Vector3 } */
  update(dt, ctx = {}) {
    dt = Math.min(dt, 0.05);
    const t = (this.t += dt), mode = ctx.mode || "idle", target = ctx.target, cam = ctx.cam;
    const waving = t < this.waveUntil;

    // glide toward the goal with a little lean into the motion
    const prev = this.pos.clone();
    this.pos.x = damp(this.pos.x, this.goal.x, 2.4, dt); this.pos.z = damp(this.pos.z, this.goal.z, 2.4, dt);
    this.vel.subVectors(this.pos, prev).divideScalar(Math.max(dt, 1e-3));
    const bob = Math.sin(t * 1.7) * 0.022 + Math.sin(t * 0.63) * 0.01;
    this.root.position.set(this.pos.x, 0.05 + bob, this.pos.z);

    // which way the body faces
    const faceTarget = (mode === "face" || mode === "talk" || waving) && cam ? cam : target;
    let yawTo = this.homeYaw ?? Math.PI;
    if (faceTarget) yawTo = Math.atan2(faceTarget.x - this.pos.x, faceTarget.z - this.pos.z);
    if (mode === "point" && target) yawTo = this.yaw + wrapPI(yawTo - this.yaw) * 0.55;    // only half-turn to point
    if (mode === "idle" && target) yawTo = (this.homeYaw ?? Math.PI) + wrapPI(yawTo - (this.homeYaw ?? Math.PI)) * 0.3;
    this.yaw = this.yaw + wrapPI(yawTo - this.yaw) * (1 - Math.exp(-3.2 * dt));
    this.root.rotation.y = this.yaw;
    const vLocal = this.vel.clone().applyAxisAngle(V(0, 1, 0), -this.yaw);
    this.body.rotation.x = damp(this.body.rotation.x, THREE.MathUtils.clamp(vLocal.z * 0.12, -0.18, 0.18), 4, dt);
    this.body.rotation.z = damp(this.body.rotation.z, THREE.MathUtils.clamp(-vLocal.x * 0.12, -0.18, 0.18) + Math.sin(t * 0.9) * 0.012, 4, dt);

    // breathing
    this.torso.scale.set(1, 1 + Math.sin(t * 1.4) * 0.006, 1 + Math.sin(t * 1.4) * 0.01);

    // head and torso look
    this.root.updateMatrixWorld(true);
    const lookP = (mode === "face" || mode === "talk" || waving) && cam ? cam : target;
    let hy = 0, hp = 0;
    if (lookP) {
      const l = this.torso.worldToLocal(lookP.clone()).sub(V(0, 0.65, 0));
      hy = THREE.MathUtils.clamp(Math.atan2(l.x, l.z), -1.1, 1.1);
      hp = THREE.MathUtils.clamp(-Math.atan2(l.y, Math.hypot(l.x, l.z)), -0.55, 0.45);
    } else {
      hy = Math.sin(t * 0.31) * 0.35 + Math.sin(t * 0.83) * 0.1; hp = -0.12 + Math.sin(t * 0.47) * 0.06;
    }
    const nod = t - this.nodT < 0.9 ? Math.sin((t - this.nodT) / 0.9 * Math.PI * 2) * 0.16 : 0;
    const tilt = mode === "talk" || this.speaking ? Math.sin(t * 2.1) * 0.06 : Math.sin(t * 0.5) * 0.03;
    this.head.rotation.y = damp(this.head.rotation.y, hy * 0.7, 6, dt);
    this.head.rotation.x = damp(this.head.rotation.x, hp + nod, 6, dt);
    this.head.rotation.z = damp(this.head.rotation.z, tilt, 3, dt);
    this.torso.rotation.y = damp(this.torso.rotation.y, hy * 0.25, 3, dt);

    // eyes: blink, and the mouth bar when speaking
    if (t > this.blinkAt) { this.blinkAt = t + 2.2 + Math.random() * 3.4; this.blinkT = t; }
    const b = this.blinkT != null ? Math.min(1, (t - this.blinkT) / 0.16) : 1;
    const lid = b < 1 ? Math.abs(Math.cos(b * Math.PI)) : 1;
    this.eyes.forEach(e => { e.scale.x = Math.max(0.08, lid); });
    const sp = this.speaking;
    this.mouth.forEach((m, i) => {
      const h = sp ? 0.5 + 1.6 * Math.abs(Math.sin(t * 13 + i * 1.3) * Math.sin(t * 5.3 + i * 0.7)) : 0.45 + (i === 3 ? 0.25 : 0);
      m.scale.y = damp(m.scale.y, h, 18, dt);
    });
    this.tint.lerp(this.tintTo, 1 - Math.exp(-3 * dt));
    this.M.eye.color.setRGB(2.4, 1.75, 0.95).multiply(this.tint);
    this.M.core.color.setRGB(3.0, 2.0, 0.85).multiply(this.tint);
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.4) + (sp ? 0.2 * Math.sin(t * 11) : 0);
    this.core.scale.setScalar(pulse);
    this.coreArc.rotation.z = t * 1.6;
    this.cone.material.uniforms.uT.value = t;
    this.cone.material.uniforms.uA.value = 0.42 + 0.08 * Math.sin(t * 7);

    // floor glow and shadow stay on the floor
    this.floorGlow.position.y = -this.root.position.y + 0.012; this.shadow.position.y = -this.root.position.y + 0.008;
    this.floorGlow.material.uniforms.uA.value = 0.45 + 0.1 * Math.sin(t * 3.1) - bob * 2;

    // arms
    const [L, R] = this.arms;
    const right = target ? this.torso.worldToLocal(target.clone()).x >= 0 : true;
    const active = right ? R : L, other = right ? L : R;
    for (const arm of this.arms) {
      let dir = V(arm.side * 0.2, -1, 0.06), bend = 0.22 + Math.sin(t * 1.4 + arm.side) * 0.03, sway = 0, curls = [0.35, 0.4, 0.45, 0.5], wristX = 0.05, wristY = arm.side * 1.45;
      const isActive = arm === active;
      if (waving && arm === R) {
        dir = V(0.62, 0.62, 0.32); bend = 1.45; sway = Math.sin(t * 9) * 0.38; curls = [0.05, 0.05, 0.05, 0.05]; wristX = -0.2; wristY = Math.PI;
      } else if (mode === "point" && target && isActive) {
        dir = this.torso.worldToLocal(target.clone()).sub(arm.shoulder.position).normalize();
        bend = 0.08; curls = [1.5, 0.0, 1.5, 1.6]; wristX = -0.05; wristY = arm.side * 1.2;
      } else if (mode === "present" && target && isActive) {
        const d = this.torso.worldToLocal(target.clone()).sub(arm.shoulder.position).normalize();
        dir = d.lerp(V(arm.side * 0.45, -0.5, 0.75), 0.35).normalize();
        bend = 0.5 + Math.sin(t * 1.3) * 0.05; curls = [0.12, 0.1, 0.12, 0.15]; wristX = -0.35; wristY = arm.side * 0.4;
      } else if (mode === "craft" && target && !waving) {
        // working at the desk: both hands on the piece, small alternating adjustments
        const ph = t * 1.9 + arm.side * 2.1;
        const p = target.clone().add(V(arm.side * (0.11 + Math.sin(ph) * 0.025), Math.sin(ph * 1.3) * 0.03 - 0.02, Math.cos(ph) * 0.03 - 0.06));
        dir = this.torso.worldToLocal(p).sub(arm.shoulder.position).normalize();
        bend = 0.32 + Math.sin(ph * 0.8) * 0.08;
        const f = Math.sin(t * 6 + arm.side) * 0.25;
        curls = [0.45 + f, 0.25 - f * 0.6, 0.5 + f * 0.5, 0.65]; wristX = 0.35 + Math.sin(ph) * 0.12; wristY = arm.side * 1.25;
      } else if ((mode === "talk" || this.speaking) && !waving) {
        // explaining with both hands, gently
        const ph = t * 2.2 + arm.side * 1.7;
        dir = V(arm.side * 0.32, -0.82, 0.45 + Math.sin(ph) * 0.08); bend = 1.05 + Math.sin(ph * 1.3) * 0.18;
        curls = [0.25, 0.22, 0.3, 0.38]; wristX = -0.25; wristY = arm.side * (0.5 + Math.sin(ph) * 0.15);
      } else if (mode === "present" && arm === other) {
        dir = V(arm.side * 0.16, -1, -0.05); bend = 0.35; wristY = arm.side * 1.45;
      }
      const qTo = new THREE.Quaternion().setFromUnitVectors(DOWN, dir.normalize());
      arm.q.slerp(qTo, 1 - Math.exp(-7 * dt)); arm.shoulder.quaternion.copy(arm.q);
      arm.bend = damp(arm.bend, bend, 8, dt); arm.sway = damp(arm.sway, sway, 14, dt);
      arm.elbow.rotation.set(-arm.bend, 0, arm.sway);
      arm.wristX = damp(arm.wristX, wristX, 8, dt); arm.wristY = damp(arm.wristY, wristY, 8, dt);
      arm.wrist.rotation.set(arm.wristX, arm.wristY, 0);
      arm.fingers.forEach((fg, i) => {
        fg.curl = damp(fg.curl, curls[i], 10, dt);
        fg.f.rotation.x = -fg.curl * 0.9; fg.tip.rotation.x = -fg.curl * 1.1;
      });
    }

    // the beam from fingertip to the presented screen
    const showBeam = (mode === "present" || mode === "point") && target && !this.lite;
    const bu = this.beam.material.uniforms;
    bu.uA.value = damp(bu.uA.value, showBeam ? (mode === "present" ? 0.85 : 0.45) : 0, 5, dt);
    bu.uT.value = t;
    this.beam.visible = bu.uA.value > 0.01 && !!(target || this.lastTarget);
    if (target) this.lastTarget = target.clone();
    if (this.beam.visible) {
      if (!this.beam.parent && this.root.parent) this.root.parent.add(this.beam);
      this.root.updateMatrixWorld(true);
      const a = active.tipObj.getWorldPosition(new THREE.Vector3()), bpt = this.lastTarget;
      const mid = a.clone().add(bpt).multiplyScalar(0.5), len = a.distanceTo(bpt);
      this.beam.position.copy(mid);
      // a flat ribbon facing the camera, along a -> b
      const along = bpt.clone().sub(a).normalize(), toCam = (cam || V(0, 2, 6)).clone().sub(mid).normalize();
      const side = new THREE.Vector3().crossVectors(along, toCam).normalize(), n = new THREE.Vector3().crossVectors(side, along);
      this.beam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, along, n));
      this.beam.scale.set(0.05, len, 1);
    }
  }
}

function wrapPI(a) { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; }
