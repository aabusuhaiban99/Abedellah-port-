/* AURA-VISION: the core at the centre of the areas step, rendered in 3D. A faceted glass crystal with an
   ember burning inside it, two metal gyroscope rings and a lime orbit, catching studio light. */
import * as THREE from "three";
import { makeEnv } from "../../assets/js/guide.js";

// additive light that leaves the canvas alpha alone, so the page behind does not show through the glow
const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export function startCore(canvas, { still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.environment = makeEnv(renderer);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50); cam.position.set(0, 0.35, 6.2); cam.lookAt(0, 0, 0);

  const rig = new THREE.Group(); scene.add(rig);
  // the sun inside: a turbulent ember surface, white-hot at the centre
  const sunMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, toneMapped: false,
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fbm(vec3 p){ float a=.5, s=0.; for(int k=0;k<5;k++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
      void main(){ vec3 p = vP*2.6; float f = fbm(p + vec3(0., uT*.25, uT*.15)); f = fbm(p + f*1.8 + uT*.1);
        float facing = clamp(dot(vN, vV), 0., 1.);
        vec3 deep = vec3(.55,.08,.01), hot = vec3(1.,.42,.08), white = vec3(1.,.9,.7);
        vec3 c = mix(deep, hot, smoothstep(.25,.65,f)); c = mix(c, white, smoothstep(.62,.9,f) * .8);
        c *= .65 + facing * .9; c += white * pow(facing, 6.) * .35;
        gl_FragColor = vec4(c * 2.2, 1.); }` });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.78, 96, 64), sunMat); rig.add(sun);
  // a fresnel shell: only its edge glows, like light caught on glass
  const shellMat = new THREE.ShaderMaterial({ ...ADD, toneMapped: false,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float r = pow(1. - abs(dot(vN, vV)), 2.6); vec3 c = mix(vec3(1.,.45,.15), vec3(1.,.85,.6), r); gl_FragColor = vec4(c * r * 1.4, r); }` });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 48), shellMat); rig.add(shell);
  // crystal edges around it
  const crystal = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.3, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 1.3, 1.0), ...ADD, opacity: 0.32, toneMapped: false }));
  rig.add(crystal);
  const gem = crystal;
  const ember = sun;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff8a3d, ...ADD, opacity: 0.85 }));
  halo.scale.setScalar(3.2); rig.add(halo); halo.renderOrder = -1;
  const inner = new THREE.PointLight(0xff7a30, 10, 6, 1.6); rig.add(inner);
  // gyroscope rings
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xe9e4dc, metalness: 1, roughness: 0.18, clearcoat: 0.6, envMapIntensity: 1.8 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.018, 24, 200), metal); r1.rotation.x = 1.2; rig.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.014, 24, 200), metal); r2.rotation.y = 1.0; rig.add(r2);
  const lime = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.012, 16, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 0.35), toneMapped: false }));
  lime.rotation.x = 1.45; rig.add(lime);
  // beads running on the lime orbit
  const beads = Array.from({ length: 3 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 3, 0.8), toneMapped: false })); lime.add(b); return b; });
  // studio lights so the glass and metal have something to catch
  const key = new THREE.DirectionalLight(0xfff1e2, 2.4); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fc4ff, 2.2); rim.position.set(4, -1, -3); scene.add(rim);

  let lean = [0, 0], on = true, raf = 0;
  const fit = () => { const w = canvas.clientWidth || 160, h = canvas.clientHeight || 160; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  fit(); addEventListener("resize", fit);
  const t0 = performance.now();
  const render = t => {
    rig.rotation.y = t * 0.35 + lean[0] * 0.6; rig.rotation.x = Math.sin(t * 0.4) * 0.12 + lean[1] * 0.4;
    gem.rotation.x = t * 0.12;
    r1.rotation.z = t * 0.6; r2.rotation.z = -t * 0.45; lime.rotation.z = t * 0.25;
    beads.forEach((b, i) => { const a = t * 1.4 + i * 2.1; b.position.set(Math.cos(a) * 1.95, Math.sin(a) * 1.95, 0); });
    sunMat.uniforms.uT.value = t; const pulse = 1 + Math.sin(t * 2.2) * 0.025; ember.scale.setScalar(pulse); halo.scale.setScalar(3.0 + Math.sin(t * 2.2) * 0.25); inner.intensity = 9 + Math.sin(t * 2.2) * 2; crystal.rotation.y = -t * 0.2;
    renderer.render(scene, cam);
  };
  const tick = now => { if (!on || !canvas.isConnected) return; render((now - t0) / 1000); raf = requestAnimationFrame(tick); };
  if (still) render(2.2); else raf = requestAnimationFrame(tick);
  return { lean: (x, y) => { lean = [x, y]; }, stop: () => { on = false; cancelAnimationFrame(raf); renderer.dispose(); }, render };
}

function glowTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.2, "rgba(255,170,90,.75)"); rg.addColorStop(0.55, "rgba(255,100,40,.18)"); rg.addColorStop(1, "rgba(255,80,30,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
