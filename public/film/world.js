// world.js — "Austin, 9:04 p.m.": the 3D film at /film/.
// One fixed WebGL canvas, one continuous camera path driven by page scroll, five composed shots:
// dusk over the river (bats leave the bridge), a leak on a rainy street, the shop where the lamp
// comes on when the AI answers, the city seen from above as an AI picks a name, and morning.
// Everything is procedural and original. Technique notes follow MengTo/Skills (MIT):
// 3d-retina-resolution (renderer and composer sized together), 3d-sky-background (one sky
// function for sky and fog), 3d-modular-buildings (windows seeded per building, floor and bay).
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const band = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Seeded PRNG (mulberry32): the city is the same city on every visit.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- the five shots (plus the closing)
// hour runs past 24 so the film can move forward from night into the next morning.
export const SHOTS = [
  { id: "dusk", pos: V(0, 4.2, 22), look: V(10, 15, -230), fov: 46, hour: 20.72 },
  { id: "leak", pos: V(91.5, 2.9, 66.5), look: V(79.5, 3.0, 49), fov: 40, hour: 21.06 },
  { id: "call", pos: V(-54.2, 4.1, 49.5), look: V(-60.4, 2.3, 28), fov: 40, hour: 21.08 },
  { id: "found", pos: V(74, 180, 175), look: V(-16, 0, -92), fov: 44, hour: 21.6 },
  { id: "morning", pos: V(-4, 3.4, 14), look: V(18, 17, -230), fov: 46, hour: 30.62 },
  { id: "lights", pos: V(6, 14, 70), look: V(4, 21, -230), fov: 48, hour: 30.85 },
];

// Light state for an hour of the clock: how dark, how much sunset glow, how much dawn.
function lightAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  const night = h >= 12 ? band(h, 19.6, 21.3) : 1 - band(h, 5.4, 7.4);
  const dusk = h >= 12 ? clamp(1 - Math.abs(h - 20.25) / 1.3, 0, 1) : 0;
  const dawn = h < 12 ? clamp(1 - Math.abs(h - 6.9) / 1.4, 0, 1) : 0;
  return { night, dusk, dawn };
}

const GLSL_NOISE = /* glsl */ `
  float hash13(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;

// ---------------------------------------------------------------- canvas textures
function drawSign(ctx, name, lit) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = "#0b0f1a"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = lit ? "rgba(255,210,63,.55)" : "rgba(255,255,255,.12)"; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = lit ? "#ffd23f" : "#3a3f4c";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let size = 92; const text = (name || "Example Plumbing Co.").toUpperCase();
  if ("fontStretch" in ctx) ctx.fontStretch = "condensed";
  do { ctx.font = `700 ${size}px "Instrument Sans", "Arial Narrow", sans-serif`; size -= 4; } while (ctx.measureText(text).width > w - 120 && size > 30);
  ctx.fillText(text, w / 2, h / 2 + 4);
}

function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function drawPhone(ctx, state) {
  const { width: w, height: h } = ctx.canvas; const { mode, lines, shown, job, slot } = state;
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#151d38"); g.addColorStop(1, "#090d1a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center"; ctx.fillStyle = "#f6f5f1";
  const mono = (s) => `600 ${s}px "Instrument Sans", system-ui, sans-serif`;
  const disp = (s) => `700 ${s}px "Instrument Sans", "Arial Narrow", sans-serif`;
  if (mode === "lock" || mode === "idle") {
    ctx.font = disp(120); ctx.fillText("9:04", w / 2, 210); ctx.font = mono(22); ctx.fillStyle = "#8e929a"; ctx.fillText("TUESDAY", w / 2, 250);
  } else if (mode === "incoming") {
    ctx.font = mono(22); ctx.fillStyle = "#8e929a"; ctx.fillText("INCOMING CALL · 9:04 PM", w / 2, 110);
    ctx.font = disp(56); ctx.fillStyle = "#f6f5f1"; ctx.fillText("(512) ••• ••41", w / 2, 190);
    ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(w / 2, h - 170, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f1830"; ctx.font = disp(30); ctx.fillText("AI", w / 2, h - 160);
  } else if (mode === "chat") {
    ctx.font = mono(20); ctx.fillStyle = "#ffd23f"; ctx.textAlign = "left"; ctx.fillText("AI ASSISTANT · LIVE", 30, 70);
    const show = (lines || []).slice(0, shown || 1).slice(-4);
    let y = 120; ctx.font = "500 24px \"Instrument Sans\", sans-serif";
    for (const [who, text] of show) {
      const words = text.split(" "); const rows = []; let row = "";
      for (const word of words) { const next = row ? `${row} ${word}` : word; if (ctx.measureText(next).width > w - 110) { rows.push(row); row = word; } else row = next; }
      rows.push(row); const bh = rows.length * 30 + 24; const x = who === "ai" ? 24 : 64;
      ctx.fillStyle = who === "ai" ? "rgba(255,210,63,.16)" : "rgba(255,255,255,.1)"; roundRect(ctx, x, y, w - 88, bh, 18); ctx.fill();
      ctx.fillStyle = "#f6f5f1"; rows.forEach((r, i) => ctx.fillText(r, x + 16, y + 36 + i * 30)); y += bh + 14;
      if (y > h - 60) break;
    }
  } else if (mode === "booked" || mode === "morning") {
    ctx.fillStyle = "#3ecf8e"; ctx.beginPath(); ctx.arc(w / 2, 170, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b2a1c"; ctx.font = disp(70); ctx.fillText("✓", w / 2, 195);
    ctx.fillStyle = "#f6f5f1"; ctx.font = disp(44); ctx.fillText(mode === "morning" ? "Morning report" : "Booked", w / 2, 300);
    ctx.font = "500 24px \"Instrument Sans\", sans-serif"; ctx.fillStyle = "#c8c9ca";
    ctx.fillText(slot || "Tomorrow 7:30 a.m.", w / 2, 345); ctx.fillText(job || "Leak under kitchen sink", w / 2, 380);
  }
}

function batTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 32; const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(32, 13);
  x.quadraticCurveTo(22, 3, 3, 8); x.quadraticCurveTo(9, 11, 8, 18); x.quadraticCurveTo(14, 13, 18, 20); x.quadraticCurveTo(25, 15, 32, 23);
  x.quadraticCurveTo(39, 15, 46, 20); x.quadraticCurveTo(50, 13, 56, 18); x.quadraticCurveTo(55, 11, 61, 8); x.quadraticCurveTo(42, 3, 32, 13);
  x.fill(); x.beginPath(); x.ellipse(32, 17, 3.2, 6, 0, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

// ---------------------------------------------------------------- mount
export function mountWorld(canvas, { reduceMotion = false, onHour, mobile = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", alpha: false });
  } catch { return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const disposables = [];
  const keep = (o) => { disposables.push(o); return o; };
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x161a2c, 0.0042);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 2400);
  camera.position.copy(SHOTS[0].pos);
  const lookNow = SHOTS[0].look.clone();
  const R = rng(20040904);

  // -------------------------------------------------------------- sky (also feeds fog colour)
  const sky = {
    top: new THREE.Color(), hor: new THREE.Color(), glow: new THREE.Color(),
    nightTop: new THREE.Color(0x03060f), nightHor: new THREE.Color(0x191a2e),
    duskTop: new THREE.Color(0x0e1640), duskHor: new THREE.Color(0xa8553f),
    dawnTop: new THREE.Color(0x2b4c88), dawnHor: new THREE.Color(0xf3a36a),
  };
  const moonDir = V(0.30, 0.31, -0.90).normalize();
  const sunDir = V(0.46, 0.035, -0.89).normalize();
  const skyMat = keep(new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: sky.top }, uHor: { value: sky.hor }, uGlow: { value: sky.glow },
      uMoonDir: { value: moonDir }, uSunDir: { value: sunDir },
      uMoonCol: { value: new THREE.Color(1.0, 0.72, 0.36) }, uSunCol: { value: new THREE.Color(1.0, 0.62, 0.32) },
      uMoon: { value: 1 }, uSun: { value: 0 }, uStars: { value: 1 }, uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uHor, uGlow, uMoonDir, uSunDir, uMoonCol, uSunCol; uniform float uMoon, uSun, uStars, uTime; varying vec3 vDir;
      ${GLSL_NOISE}
      void main(){
        vec3 d = normalize(vDir); float h = clamp(d.y, -0.25, 1.0);
        vec3 col = mix(uHor, uTop, pow(smoothstep(-0.03, 0.6, h), 0.55));
        col += uGlow * exp(-max(h, 0.0) * 16.0);
        vec3 sp = d * 240.0; vec3 cell = floor(sp); float s = hash13(cell);
        float star = step(0.9968, s) * smoothstep(0.06, 0.32, h) * smoothstep(0.34, 0.0, length(fract(sp) - 0.5));
        col += vec3(0.9, 0.93, 1.0) * star * (0.6 + 0.4 * sin(uTime * 1.7 + s * 90.0)) * uStars * 1.6;
        float md = dot(d, uMoonDir); float ang = acos(clamp(md, -1.0, 1.0)); float r = 0.108;
        vec3 tg = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0))); vec3 bt = cross(tg, uMoonDir);
        vec2 mp = vec2(dot(d - uMoonDir, tg), dot(d - uMoonDir, bt)) / r;
        float maria = vnoise(vec3(mp * 2.4, 1.7)) * 0.6 + vnoise(vec3(mp * 6.0, 4.1)) * 0.28 + vnoise(vec3(mp * 15.0, 9.3)) * 0.12;
        float limb = sqrt(max(0.0, 1.0 - dot(mp, mp)));
        vec3 moon = uMoonCol * (0.5 + 0.5 * limb) * mix(1.0, 0.58, smoothstep(0.42, 0.72, maria));
        float disc = smoothstep(r, r - 0.002, ang);
        col = mix(col, moon * 1.15, disc * uMoon);
        col += uMoonCol * (smoothstep(r * 2.4, r, ang) * 0.06 + pow(max(md, 0.0), 40.0) * 0.05) * uMoon * (1.0 - disc);
        float sg = max(dot(d, uSunDir), 0.0);
        col += uSunCol * (pow(sg, 5.0) * 0.38 + pow(sg, 80.0) * 0.9 + pow(sg, 2400.0) * 7.0) * uSun;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  }));
  const skyMesh = new THREE.Mesh(keep(new THREE.SphereGeometry(1000, 48, 24)), skyMat);
  skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);

  // -------------------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight(0x2d3a66, 0x07090f, 0.7); scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0x9db0e0, 0.55); moonLight.position.copy(moonDir).multiplyScalar(300); scene.add(moonLight);

  // -------------------------------------------------------------- ground, banks, streets
  const groundMat = keep(new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.96 }));
  const streetMat = keep(new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.42, metalness: 0.15 }));
  const plane = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d)), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m; };
  plane(1600, 600, groundMat, 0, 0, 294);        // near bank (z > -6)
  plane(1600, 800, groundMat, 0, 0, -526);       // far bank (z < -126)
  plane(1600, 7, streetMat, 0, 0.02, 60);        // neighbourhood street
  plane(1600, 7, streetMat, 0, 0.02, 36.5);      // shop street
  plane(1600, 6, streetMat, 0, 0.02, -132);      // far-bank riverside road
  // River walls
  const wallMat = keep(new THREE.MeshStandardMaterial({ color: 0x1a1f2b, roughness: 0.9 }));
  for (const z of [-6, -126]) { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(1600, 1.6, 0.8)), wallMat); m.position.set(0, -0.2, z); scene.add(m); }

  // -------------------------------------------------------------- river (planar reflection, streaked by ripples)
  const waterShader = {
    name: "RiverShader",
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x05080f) }, uFog: { value: new THREE.Color() }, uFogDensity: { value: 0.004 } },
    vertexShader: /* glsl */ `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld;
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime, uFogDensity; uniform vec3 uDeep, uFog; varying vec4 vUv; varying vec3 vWorld;
      ${GLSL_NOISE}
      void main(){
        vec2 p = vWorld.xz;
        float w = vnoise(vec3(p.x * 0.05, p.y * 0.32 - uTime * 0.3, uTime * 0.08)) + 0.5 * vnoise(vec3(p.x * 0.14, p.y * 0.8 + uTime * 0.5, 3.0));
        float near = clamp(18.0 / max(distance(vWorld, cameraPosition), 1.0), 0.15, 1.0);
        vec4 uv = vUv; uv.x += (w - 0.75) * 0.006 * uv.w * near;
        vec3 acc = vec3(0.0);
        for (int i = 0; i < 7; i++) { vec4 u = uv; u.y += (float(i) - 3.0) * 0.0045 * uv.w * (0.6 + w) * near; acc += texture2DProj(tDiffuse, u).rgb; }
        acc /= 7.0;
        vec3 col = mix(uDeep, acc * 0.92, 0.8);
        float d = distance(vWorld, cameraPosition); float f = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
        col = mix(col, uFog, clamp(f, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const reflScale = mobile ? 0.35 : 0.5;
  const river = new Reflector(keep(new THREE.PlaneGeometry(1600, 120)), { textureWidth: 512, textureHeight: 512, clipBias: 0.003, shader: waterShader });
  river.rotation.x = -Math.PI / 2; river.position.set(0, -0.35, -66); scene.add(river);

  // -------------------------------------------------------------- skyline: instanced towers with seeded lit windows
  const towerList = [];
  const addTower = (x, z, w, d, h) => towerList.push({ x, z, w, d, h, seed: R() * 100 });
  addTower(-6, -218, 24, 22, 82); addTower(26, -236, 20, 18, 72); addTower(-36, -244, 20, 18, 66);
  addTower(48, -212, 16, 16, 58); addTower(-62, -214, 18, 16, 50); addTower(10, -268, 22, 22, 62);
  for (let x = -280; x <= 280; x += 13) {
    for (let z = -142; z >= -360; z -= 13) {
      if (R() < 0.18) continue;
      const cx = x + (R() - 0.5) * 4, cz = z + (R() - 0.5) * 4;
      if (towerList.some((t) => Math.abs(t.x - cx) < (t.w + 8) / 2 + 4 && Math.abs(t.z - cz) < (t.d + 8) / 2 + 4)) continue;
      const dist = Math.hypot(cx - 2, (cz + 228) * 1.2);
      const core = Math.exp(-(dist * dist) / 4400);
      let h = 6 + R() * 11 + core * (26 + R() * 30);
      if (z > -152) h = Math.min(h, 12 + R() * 20);  // waterfront row stays low
      addTower(cx, cz, 7 + R() * 6, 7 + R() * 6, h);
    }
  }
  // Taller buildings step back: a podium at full footprint, a slimmer shaft above it.
  for (const t of towerList.slice()) {
    if (t.h < 34) continue;
    const split = t.h * (0.42 + R() * 0.2);
    towerList.push({ x: t.x + (R() - 0.5) * 2, z: t.z + (R() - 0.5) * 2, w: t.w * 0.72, d: t.d * 0.72, h: t.h, y0: split, seed: t.seed + 0.37 });
    t.h = split;
  }
  const towerGeo = keep(new THREE.BoxGeometry(1, 1, 1)); towerGeo.translate(0, 0.5, 0);
  const towerMat = keep(new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uLit: { value: 0.4 }, uNight: { value: 1 }, uSkyTop: { value: new THREE.Color() }, uSkyHor: { value: new THREE.Color() }, uTime: { value: 0 } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float aSeed; varying vec3 vWorld; varying vec3 vN; varying float vSeed; varying float vH;
      void main(){
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorld = world.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vSeed = aSeed;
        vH = (instanceMatrix * vec4(0.0, 1.0, 0.0, 1.0)).y;
        vec4 mvPosition = viewMatrix * world; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uLit, uNight, uTime; uniform vec3 uSkyTop, uSkyHor; varying vec3 vWorld; varying vec3 vN; varying float vSeed; varying float vH;
      ${GLSL_NOISE}
      void main(){
        vec3 n = normalize(vN);
        vec3 base = mix(vec3(0.016, 0.02, 0.032), vec3(0.045, 0.05, 0.07), fract(vSeed * 7.13));
        vec3 col = base + uSkyTop * 0.10 * (0.4 + 0.6 * max(n.y, 0.0)) + uSkyHor * 0.05 * (1.0 - abs(n.y));
        col *= mix(0.55, 1.0, smoothstep(0.0, 18.0, vWorld.y));
        float curtain = step(0.58, fract(vSeed * 5.71));
        if (abs(n.y) < 0.5 && curtain > 0.5) {
          vec2 uv = abs(n.x) > 0.5 ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
          float floorId = floor(uv.y / 3.6); float fy = fract(uv.y / 3.6);
          float topFade = step(uv.y, vH - 1.0) * step(2.0, uv.y);
          vec3 glass = mix(vec3(0.02, 0.035, 0.07), uSkyHor * 0.42 + uSkyTop * 0.3, 0.25 + 0.35 * smoothstep(0.0, 1.0, fy));
          float spandrel = step(0.8, fy);
          float bay = floor(uv.x / 4.5);
          float on = step(1.0 - uLit * 0.55, hash12(vec2(floorId, bay) + vSeed * 3.3));
          float mull = step(0.92, fract(uv.x / 1.5));
          vec3 office = vec3(0.75, 0.85, 1.0) * (0.55 + 0.5 * hash12(vec2(floorId, vSeed)));
          col = mix(col, glass, topFade * (1.0 - spandrel));
          col += office * on * (1.0 - spandrel) * (1.0 - mull * 0.7) * topFade * uNight * smoothstep(0.1, 0.5, fy);
        } else if (abs(n.y) < 0.5) {
          vec2 uv = abs(n.x) > 0.5 ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
          vec2 cs = vec2(2.4 + fract(vSeed * 3.1) * 1.2, 3.3);
          vec2 id = floor(uv / cs); vec2 f = fract(uv / cs);
          float win = step(0.16, f.x) * step(f.x, 0.84) * step(0.2, f.y) * step(f.y, 0.8);
          float topFade = step(uv.y, vH - 1.8) * step(1.6, uv.y);
          float r = hash12(id + vSeed * 13.7 + n.xz * 5.3);
          float lit = step(1.0 - uLit, r) * topFade;
          vec3 warm = vec3(1.0, 0.70, 0.36), cool = vec3(0.62, 0.78, 1.0);
          vec3 wc = mix(warm, cool, step(0.72, hash12(id * 1.7 + vSeed)));
          vec3 glass = mix(vec3(0.03, 0.045, 0.08), uSkyHor * 0.35, 0.35 + 0.3 * hash12(id + 2.0));
          col = mix(col, glass, win * 0.8 * topFade);
          col += win * lit * wc * (0.65 + 0.95 * hash12(id + 7.0)) * uNight;
          col += vec3(0.04, 0.05, 0.07) * step(0.93, fract(uv.y / 3.3)) * topFade;
        } else if (n.y > 0.5) {
          col += uSkyTop * 0.06;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    fog: true,
  }));
  const towers = new THREE.InstancedMesh(towerGeo, towerMat, towerList.length);
  const seeds = new Float32Array(towerList.length);
  const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const s3 = new THREE.Vector3(); const p3 = new THREE.Vector3();
  towerList.forEach((t, i) => { m4.compose(p3.set(t.x, t.y0 || 0, t.z), q.identity(), s3.set(t.w, t.h - (t.y0 || 0), t.d)); towers.setMatrixAt(i, m4); seeds[i] = t.seed; });
  towerGeo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  towers.frustumCulled = false; scene.add(towers);

  // Crowns and aviation lights on the six tallest
  const tallest = towerList.filter((t) => t.y0).sort((a, b) => b.h - a.h).slice(0, 6);
  const crownMat = keep(new THREE.MeshStandardMaterial({ color: 0x1b2232, roughness: 0.6, metalness: 0.3 }));
  const beaconMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.25, 0.15) }));
  const beaconGeo = keep(new THREE.SphereGeometry(0.55, 8, 6));
  const beacons = [];
  tallest.forEach((t, i) => {
    if (i < 3) { const c = new THREE.Mesh(keep(new THREE.ConeGeometry(Math.min(t.w, t.d) * 0.62, 12 + i * 3, 4, 1)), crownMat); c.rotation.y = Math.PI / 4; c.position.set(t.x, t.h + (12 + i * 3) / 2, t.z); scene.add(c); t.top = t.h + 12 + i * 3; }
    const b = new THREE.Mesh(beaconGeo, beaconMat); b.position.set(t.x, (t.top || t.h) + 0.8, t.z); scene.add(b); beacons.push(b);
  });

  // -------------------------------------------------------------- bridge with lamps and traffic
  const concrete = keep(new THREE.MeshStandardMaterial({ color: 0x1d2331, roughness: 0.85 }));
  const deck = new THREE.Mesh(keep(new THREE.BoxGeometry(9, 1.4, 160)), concrete); deck.position.set(-38, 5.4, -66); scene.add(deck);
  const archGeo = keep(new THREE.TorusGeometry(5.4, 0.6, 8, 28, Math.PI)); const pierGeo = keep(new THREE.BoxGeometry(8.4, 5, 1.4));
  for (let i = 0; i < 10; i++) { const arch = new THREE.Mesh(archGeo, concrete); arch.rotation.y = Math.PI / 2; arch.position.set(-38, -0.7, -120 + i * 12); scene.add(arch); }
  for (let i = 0; i <= 10; i++) { const pier = new THREE.Mesh(pierGeo, concrete); pier.position.set(-38, 2.4, -126 + i * 12); scene.add(pier); }
  const bulbMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.8) }));
  const bulbGeo = keep(new THREE.SphereGeometry(0.22, 8, 6));
  const poleGeo = keep(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6));
  const poleMat = keep(new THREE.MeshStandardMaterial({ color: 0x232a38, roughness: 0.7 }));
  const lampSpots = [];
  const addLamp = (x, z, y0 = 0) => { lampSpots.push([x, z, y0]); };
  for (let z = -138; z <= 4; z += 9) { addLamp(-42.2, z, 6.1); addLamp(-33.8, z, 6.1); }
  for (let x = -240; x <= 240; x += 17) { if (Math.abs(x) > 20) addLamp(x, -1.5); addLamp(x + 8, -129.5); }
  for (let x = 46; x <= 170; x += 24) addLamp(x, 56.2);
  addLamp(86.5, 56.4); addLamp(-67, 33.6); addLamp(-49, 33.6);
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampSpots.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampSpots.length);
  lampSpots.forEach(([x, z, y0], i) => {
    m4.compose(p3.set(x, y0 + 2.1, z), q.identity(), s3.set(1, 1, 1)); poles.setMatrixAt(i, m4);
    m4.compose(p3.set(x, y0 + 4.3, z), q.identity(), s3.set(1, 1, 1)); bulbs.setMatrixAt(i, m4);
  });
  scene.add(poles, bulbs);
  // Light pools on the ground under each lamp (additive decals, no real lights needed)
  const poolMat = keep(new THREE.ShaderMaterial({
    uniforms: { uStrength: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uStrength; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(1.0 - d, 0.0), 2.2); gl_FragColor = vec4(vec3(1.0, 0.68, 0.36) * a * 0.55 * uStrength, 1.0); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  const poolGeo = keep(new THREE.PlaneGeometry(1, 1)); poolGeo.rotateX(-Math.PI / 2);
  const pools = new THREE.InstancedMesh(poolGeo, poolMat, lampSpots.length);
  lampSpots.forEach(([x, z, y0], i) => { m4.compose(p3.set(x, y0 + 0.06, z), q.identity(), s3.set(13, 1, 13)); pools.setMatrixAt(i, m4); });
  pools.renderOrder = 2; scene.add(pools);

  // Traffic: small glowing boxes on the bridge and the riverside road
  const carGeo = keep(new THREE.BoxGeometry(1.2, 0.5, 1.2));
  const carMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const CARS = [];
  for (let i = 0; i < 7; i++) CARS.push({ a: V(-39.8, 6.4, -150), b: V(-39.8, 6.4, 20), col: new THREE.Color(2.4, 2.3, 2.1), speed: 0.03, off: i / 7 });
  for (let i = 0; i < 6; i++) CARS.push({ a: V(-36.2, 6.4, 20), b: V(-36.2, 6.4, -150), col: new THREE.Color(2.2, 0.15, 0.08), speed: 0.026, off: i / 6 + 0.07 });
  for (let i = 0; i < 10; i++) CARS.push({ a: V(-260, 0.5, -131), b: V(260, 0.5, -131), col: i % 2 ? new THREE.Color(2.2, 0.15, 0.08) : new THREE.Color(2.4, 2.3, 2.1), speed: 0.01, off: i / 10 });
  const cars = new THREE.InstancedMesh(carGeo, carMat, CARS.length);
  CARS.forEach((c, i) => cars.setColorAt(i, c.col)); cars.frustumCulled = false; scene.add(cars);

  // -------------------------------------------------------------- trees (Austin live oaks: wide, low canopies)
  const treeSpots = [];
  for (let x = -240; x <= 240; x += 6 + R() * 6) { if (x < -30 || x > 40) treeSpots.push([x, 6 + R() * 10]); }
  for (let x = -260; x <= 260; x += 7 + R() * 7) treeSpots.push([x, -137 - R() * 3]);
  for (let x = 40; x <= 175; x += 9 + R() * 8) { treeSpots.push([x, 33 - R() * 7]); treeSpots.push([x + 4, 88 + R() * 8]); }
  for (let x = -100; x <= -20; x += 8 + R() * 8) treeSpots.push([x, 20 - R() * 6]);
  const canopyGeo = keep(new THREE.IcosahedronGeometry(1, 1));
  const canopyMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }));
  const trunkGeo = keep(new THREE.CylinderGeometry(0.22, 0.32, 1, 6)); trunkGeo.translate(0, 0.5, 0);
  const trunkMat = keep(new THREE.MeshStandardMaterial({ color: 0x14100d, roughness: 1 }));
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeSpots.length * 2);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const tint = new THREE.Color();
  treeSpots.forEach(([x, z], i) => {
    const h = 2.4 + R() * 2.4, r = 2.6 + R() * 2.6;
    m4.compose(p3.set(x, 0, z), q.identity(), s3.set(1, h, 1)); trunks.setMatrixAt(i, m4);
    for (let k = 0; k < 2; k++) {
      m4.compose(p3.set(x + (k ? r * 0.45 : -r * 0.2), h + r * 0.35 + k * 0.4, z + (k ? 0.6 : -0.4)), q.setFromEuler(new THREE.Euler(0, R() * 3, 0)), s3.set(r * (k ? 0.7 : 1), r * 0.55, r * (k ? 0.75 : 0.95)));
      canopies.setMatrixAt(i * 2 + k, m4); canopies.setColorAt(i * 2 + k, tint.setRGB(0.05 + R() * 0.03, 0.075 + R() * 0.04, 0.06 + R() * 0.02));
    }
  });
  scene.add(canopies, trunks);

  // -------------------------------------------------------------- the neighbourhood (chapter 01)
  const houseMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
  const roofMat = keep(new THREE.MeshStandardMaterial({ color: 0x141821, roughness: 0.8 }));
  const roofShape = new THREE.Shape(); roofShape.moveTo(-0.5, 0); roofShape.lineTo(0.5, 0); roofShape.lineTo(0, 0.5); roofShape.closePath();
  const roofGeo = keep(new THREE.ExtrudeGeometry(roofShape, { depth: 1, bevelEnabled: false })); roofGeo.translate(0, 0, -0.5);
  const bodyGeo = keep(new THREE.BoxGeometry(1, 1, 1)); bodyGeo.translate(0, 0.5, 0);
  const houses = [];
  for (let i = 0; i < 11; i++) { houses.push({ x: 44 + i * 12, z: 46, face: 1, hero: i === 3 }); houses.push({ x: 50 + i * 12 + (R() - 0.5) * 2, z: 75, face: -1 }); }
  const hero = houses.find((h) => h.hero);
  const bodies = new THREE.InstancedMesh(bodyGeo, houseMat, houses.length);
  const roofs = new THREE.InstancedMesh(roofGeo, roofMat, houses.length);
  const winGeo = keep(new THREE.PlaneGeometry(1, 1));
  const winMat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const winList = [];
  houses.forEach((hs, i) => {
    const w = hs.hero ? 10.6 : 8.4 + R() * 2.2, d = 7.5 + R() * 2, h = hs.hero ? 4.4 : 3.6 + R() * 1.4;
    Object.assign(hs, { w, d, h });
    m4.compose(p3.set(hs.x, 0, hs.z), q.setFromAxisAngle(V(0, 1, 0), hs.face === 1 ? 0 : Math.PI), s3.set(w, h, d)); bodies.setMatrixAt(i, m4);
    bodies.setColorAt(i, tint.setRGB(0.10 + R() * 0.05, 0.10 + R() * 0.05, 0.12 + R() * 0.05));
    m4.compose(p3.set(hs.x, h, hs.z), q.setFromAxisAngle(V(0, 1, 0), Math.PI / 2), s3.set(d + 0.8, h * 0.7 + 1.6, w + 1.0)); roofs.setMatrixAt(i, m4);
    const fz = hs.z + hs.face * (d / 2 + 0.03);
    const slots = hs.hero ? [[-3.2, 1.9, 2.4, 1.5, "kitchen"], [0.4, 1.4, 1.1, 2.4, "door"], [3.4, 1.9, 2.0, 1.4, "dim"]] : [[-w / 4, 1.9, 1.8, 1.3], [w / 4, 1.9, 1.8, 1.3]];
    for (const [ox, oy, sw, sh, kind] of slots) {
      const lit = kind === "kitchen" ? new THREE.Color(2.3, 1.35, 0.5) : kind === "door" ? new THREE.Color(0.06, 0.05, 0.05) : kind === "dim" ? new THREE.Color(0.25, 0.32, 0.75) : R() < 0.42 ? new THREE.Color(1.1 + R() * 0.4, 0.66 + R() * 0.2, 0.26) : new THREE.Color(0.02, 0.025, 0.04);
      winList.push({ pos: V(hs.x + ox * hs.face, oy, fz), rot: hs.face === 1 ? 0 : Math.PI, sw, sh, col: lit, kind });
    }
    if (hs.hero) { winList.push({ pos: V(hs.x + 1.9, 3.2, fz + 0.2), rot: 0, sw: 0.3, sh: 0.3, col: new THREE.Color(2.4, 1.6, 0.8), kind: "porch" }); }
  });
  const wins = new THREE.InstancedMesh(winGeo, winMat, winList.length);
  winList.forEach((wl, i) => { m4.compose(wl.pos, q.setFromAxisAngle(V(0, 1, 0), wl.rot), s3.set(wl.sw, wl.sh, 1)); wins.setMatrixAt(i, m4); wins.setColorAt(i, wl.col); });
  scene.add(bodies, roofs, wins);
  // A warm spill from the kitchen onto the wet front walk
  const kitchenGlow = new THREE.PointLight(0xffb060, 0, 16, 1.6); kitchenGlow.position.set(hero.x - 3.2, 2.0, hero.z + hero.d / 2 + 1.4); scene.add(kitchenGlow);

  // -------------------------------------------------------------- the shop (chapter 02): sign, glass, desk, lamp, phone
  const shop = new THREE.Group(); shop.position.set(-60, 0, 26); scene.add(shop);
  const brick = keep(new THREE.MeshStandardMaterial({ color: 0x241e1f, roughness: 0.92 }));
  const trim = keep(new THREE.MeshStandardMaterial({ color: 0x10141d, roughness: 0.6, metalness: 0.4 }));
  const box = (w, h, d, mat, x, y, z, parent = shop) => { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), mat); m.position.set(x, y, z); parent.add(m); return m; };
  box(18, 6.4, 0.4, brick, 0, 3.2, -5);           // back wall
  box(0.4, 6.4, 10, brick, -9, 3.2, 0); box(0.4, 6.4, 10, brick, 9, 3.2, 0);
  box(18.8, 0.5, 10.6, trim, 0, 6.6, 0);           // roof slab
  box(3.2, 6.4, 0.5, brick, -7.6, 3.2, 5); box(3.2, 6.4, 0.5, brick, 7.6, 3.2, 5); // front piers
  box(12, 1.7, 0.5, brick, 0, 5.55, 5);            // header above glass (sign sits on it)
  box(12, 0.7, 0.5, trim, 0, 0.35, 5);             // kick plate
  box(0.18, 4.0, 0.3, trim, 0, 2.7, 5.05);         // mullion
  const glassMat = keep(new THREE.MeshStandardMaterial({ color: 0x0c1424, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }));
  const glass = new THREE.Mesh(keep(new THREE.PlaneGeometry(12, 4.0)), glassMat); glass.position.set(0, 2.7, 5.02); shop.add(glass);
  const floorMat = keep(new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.7 }));
  box(17.6, 0.1, 9.8, floorMat, 0, 0.05, 0);
  const interiorWall = keep(new THREE.MeshStandardMaterial({ color: 0x3a3430, roughness: 0.9 }));
  box(17.4, 6, 0.1, interiorWall, 0, 3.1, -4.7);
  // Shelves of fittings along the back wall
  const shelfMat = keep(new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 0.7 }));
  const fitMat = keep(new THREE.MeshStandardMaterial({ color: 0x8c8f96, roughness: 0.35, metalness: 0.8 }));
  for (let r = 0; r < 3; r++) {
    box(9, 0.12, 0.9, shelfMat, -2.5, 1.4 + r * 1.2, -4.1);
    for (let k = 0; k < 9; k++) box(0.5, 0.4 + R() * 0.3, 0.5, fitMat, -6.4 + k * 0.95, 1.7 + r * 1.2, -4.1);
  }
  // Desk, chair, lamp and phone, close to the glass so they read from the street
  const deskMat = keep(new THREE.MeshStandardMaterial({ color: 0x6b4f37, roughness: 0.55 }));
  box(5.2, 0.14, 2.0, deskMat, 1.2, 1.32, 2.6); box(0.14, 1.3, 1.9, deskMat, -1.3, 0.65, 2.6); box(0.14, 1.3, 1.9, deskMat, 3.7, 0.65, 2.6);
  const chair = box(1.1, 1.0, 1.1, trim, 1.2, 0.9, 1.2); chair.rotation.y = 0.2;
  const lampGroup = new THREE.Group(); lampGroup.position.set(-0.5, 1.39, 2.4); shop.add(lampGroup);
  const lampMetal = keep(new THREE.MeshStandardMaterial({ color: 0x1b1f29, roughness: 0.35, metalness: 0.7 }));
  const lb = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.32, 0.38, 0.08, 20)), lampMetal); lampGroup.add(lb);
  const arm = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8)), lampMetal); arm.position.set(0.18, 0.62, 0); arm.rotation.z = -0.3; lampGroup.add(arm);
  const shade = new THREE.Mesh(keep(new THREE.ConeGeometry(0.42, 0.55, 24, 1, true)), keep(new THREE.MeshStandardMaterial({ color: 0x1b1f29, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide })));
  shade.position.set(0.5, 1.22, 0); shade.rotation.z = -0.9; lampGroup.add(shade);
  const bulbOn = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.06, 0.03) }));
  const lampBulb = new THREE.Mesh(keep(new THREE.SphereGeometry(0.13, 12, 8)), bulbOn); lampBulb.position.set(0.62, 1.1, 0); lampGroup.add(lampBulb);
  const lampSpot = new THREE.SpotLight(0xffc56a, 0, 14, 0.95, 0.55, 1.4); lampSpot.position.set(-0.0, 2.45, 2.4); lampSpot.target.position.set(1.4, 1.3, 2.7);
  shop.add(lampSpot, lampSpot.target);
  const roomFill = new THREE.PointLight(0xffb062, 0, 22, 1.4); roomFill.position.set(0, 4.6, 1); shop.add(roomFill);
  const streetSpill = new THREE.PointLight(0xffc06a, 0, 18, 1.5); streetSpill.position.set(0, 2.2, 7.5); shop.add(streetSpill);
  // Phone (a little larger than life so it reads from the street)
  const phoneCanvas = document.createElement("canvas"); phoneCanvas.width = 360; phoneCanvas.height = 720;
  const phoneTex = keep(new THREE.CanvasTexture(phoneCanvas)); phoneTex.colorSpace = THREE.SRGBColorSpace; phoneTex.anisotropy = 4;
  const phoneBody = new THREE.Mesh(keep(new RoundedBoxGeometry(0.62, 0.06, 1.2, 4, 0.08)), keep(new THREE.MeshStandardMaterial({ color: 0x0a0c12, roughness: 0.3, metalness: 0.5 })));
  phoneBody.rotation.order = "YXZ"; phoneBody.rotation.set(1.22, -0.32, 0); phoneBody.position.set(2.1, 1.98, 3.1); shop.add(phoneBody);
  box(0.7, 0.12, 0.5, trim, 2.1, 1.45, 3.0);
  const screenMat = keep(new THREE.MeshBasicMaterial({ map: phoneTex, color: new THREE.Color(1.6, 1.6, 1.6) }));
  const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.56, 1.12)), screenMat); screen.rotation.x = -Math.PI / 2; screen.position.y = 0.035; phoneBody.add(screen);
  // Sign on the header
  const signCanvas = document.createElement("canvas"); signCanvas.width = 1024; signCanvas.height = 150;
  const signTex = keep(new THREE.CanvasTexture(signCanvas)); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 4;
  const signMat = keep(new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(0.5, 0.5, 0.5) }));
  const sign = new THREE.Mesh(keep(new THREE.PlaneGeometry(11.2, 1.64)), signMat); sign.position.set(0, 5.55, 5.27); shop.add(sign);
  // The van out front
  const vanMat = keep(new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: 0.45, metalness: 0.25 }));
  const van = new THREE.Group(); van.position.set(8.2, 0, 10.6); van.rotation.y = -0.06; shop.add(van);
  const vb = new THREE.Mesh(keep(new RoundedBoxGeometry(5.6, 2.3, 2.2, 3, 0.3)), vanMat); vb.position.y = 1.65; van.add(vb);
  const vwin = new THREE.Mesh(keep(new THREE.BoxGeometry(1.2, 0.8, 2.24)), keep(new THREE.MeshStandardMaterial({ color: 0x0a0e16, roughness: 0.1, metalness: 0.6 }))); vwin.position.set(-2.0, 2.15, 0); van.add(vwin);
  const stripe = new THREE.Mesh(keep(new THREE.BoxGeometry(3.6, 0.3, 2.26)), keep(new THREE.MeshStandardMaterial({ color: 0xd9ad1f, roughness: 0.5 }))); stripe.position.set(0.7, 1.4, 0); van.add(stripe);
  const wheelGeo = keep(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 18)); wheelGeo.rotateX(Math.PI / 2);
  for (const [x, z] of [[-1.8, 1.05], [1.8, 1.05], [-1.8, -1.05], [1.8, -1.05]]) { const w = new THREE.Mesh(wheelGeo, trim); w.position.set(x, 0.48, z); van.add(w); }

  // -------------------------------------------------------------- "found": arcs from a question to three businesses
  const glowTex = keep(glowTexture());
  const askPoint = V(-8, 86, -60);
  const foundTargets = [
    { p: V(-60, 7.2, 26), hero: true },
    { p: V(tallest[1].x, (tallest[1].top || tallest[1].h) + 2, tallest[1].z) },
    { p: V(tallest[3].x, (tallest[3].top || tallest[3].h) + 2, tallest[3].z) },
  ];
  const arcMat = (hero) => keep(new THREE.ShaderMaterial({
    uniforms: { uReveal: { value: 0 }, uTime: { value: 0 }, uCol: { value: hero ? new THREE.Color(4.0, 2.9, 0.6) : new THREE.Color(1.1, 1.2, 1.5) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uReveal, uTime; uniform vec3 uCol; varying vec2 vUv;
      void main(){ float head = uReveal * 1.08; float a = smoothstep(head, head - 0.06, vUv.x); float pulse = 0.55 + 0.45 * smoothstep(0.85, 1.0, fract(vUv.x * 3.0 - uTime * 0.6));
        float edge = 1.0 - abs(vUv.y - 0.5) * 2.0; gl_FragColor = vec4(uCol * a * pulse * edge, 1.0); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  const arcs = foundTargets.map((t) => {
    const mid = askPoint.clone().lerp(t.p, 0.5); mid.y += 34;
    const curve = new THREE.QuadraticBezierCurve3(askPoint, mid, t.p);
    const mesh = new THREE.Mesh(keep(new THREE.TubeGeometry(curve, 96, t.hero ? 0.55 : 0.32, 8, false)), arcMat(t.hero));
    mesh.visible = false; scene.add(mesh); return mesh;
  });
  const pillarMat = keep(new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uA; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.0) * uA; gl_FragColor = vec4(vec3(3.0, 2.1, 0.5) * a, 1.0); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }));
  const pillar = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.4, 2.6, 140, 32, 1, true)), pillarMat);
  pillar.position.set(-60, 70, 26); pillar.visible = false; scene.add(pillar);
  const askOrb = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(4, 3.2, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
  askOrb.position.copy(askPoint); askOrb.scale.setScalar(16); askOrb.visible = false; scene.add(askOrb);

  // -------------------------------------------------------------- bats leaving the bridge at dusk
  const BATS = mobile ? 900 : 2000;
  const batGeo = keep(new THREE.BufferGeometry());
  const batSeed = new Float32Array(BATS * 3); for (let i = 0; i < batSeed.length; i++) batSeed[i] = R();
  batGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BATS * 3), 3));
  batGeo.setAttribute("aSeed", new THREE.BufferAttribute(batSeed, 3));
  const batMat = keep(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uA: { value: 1 }, uMap: { value: keep(batTexture()) }, uScale: { value: 1 } },
    vertexShader: /* glsl */ `uniform float uTime, uScale; attribute vec3 aSeed; varying float vA; varying float vFlap;
      void main(){
        float t = fract(uTime * 0.022 + aSeed.x);
        vec3 start = vec3(-38.0 + (aSeed.y - 0.5) * 6.0, 3.6, -66.0 + (aSeed.z - 0.5) * 100.0);
        vec3 p = start + vec3(t * 210.0 * (0.65 + 0.35 * aSeed.y), t * 34.0 + t * t * 70.0 + sin(t * 9.0 + aSeed.z * 20.0) * 2.2, -t * 150.0 + sin(t * 5.0 + aSeed.y * 12.0) * 9.0);
        p += (aSeed - 0.5) * vec3(14.0, 8.0, 14.0) * (0.2 + t * 2.6);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uScale * (0.9 + aSeed.z * 0.8) * 380.0 / -mv.z;
        gl_Position = projectionMatrix * mv;
        vA = smoothstep(0.0, 0.04, t) * smoothstep(1.0, 0.75, t);
        vFlap = abs(sin(uTime * 22.0 + aSeed.x * 60.0));
      }`,
    fragmentShader: /* glsl */ `uniform sampler2D uMap; uniform float uA; varying float vA; varying float vFlap;
      void main(){ vec2 c = gl_PointCoord - 0.5; c.y = c.y * 2.0 / (0.35 + 0.65 * vFlap); vec2 uv = c + 0.5; if (uv.y < 0.0 || uv.y > 1.0) discard;
        float a = texture2D(uMap, uv).a * vA * uA; if (a < 0.05) discard; gl_FragColor = vec4(vec3(0.012, 0.012, 0.02), a); }`,
    transparent: true, depthWrite: false,
  }));
  const bats = new THREE.Points(batGeo, batMat); bats.frustumCulled = false; scene.add(bats);

  // -------------------------------------------------------------- rain (wraps around the camera, fixed in the world)
  const DROPS = mobile ? 1600 : 4200;
  const rainGeo = keep(new THREE.BufferGeometry());
  const rp = new Float32Array(DROPS * 2 * 3); const rs = new Float32Array(DROPS * 2 * 3); const re = new Float32Array(DROPS * 2);
  for (let i = 0; i < DROPS; i++) { const a = R(), b = R(), c = R(); for (let k = 0; k < 2; k++) { rs.set([a, b, c], (i * 2 + k) * 3); re[i * 2 + k] = k; } }
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rainGeo.setAttribute("aSeed", new THREE.BufferAttribute(rs, 3)); rainGeo.setAttribute("aEnd", new THREE.BufferAttribute(re, 1));
  const rainMat = keep(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uA: { value: 0 } },
    vertexShader: /* glsl */ `uniform float uTime; uniform vec3 uCam; attribute vec3 aSeed; attribute float aEnd; varying float vA;
      void main(){ float B = 44.0, H = 30.0;
        vec3 w; w.x = uCam.x + (fract((aSeed.x * B - uCam.x) / B) - 0.5) * B; w.z = uCam.z + (fract((aSeed.z * B - uCam.z) / B) - 0.5) * B;
        w.y = uCam.y + (fract((aSeed.y * H - uTime * 24.0 * (0.85 + 0.3 * aSeed.x) - uCam.y) / H) - 0.5) * H;
        w += vec3(0.12, -0.85, 0.05) * aEnd; vA = 1.0 - aEnd * 0.85;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.62, 0.7, 0.85) * 0.5, uA * vA * 0.32); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  const rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; scene.add(rain);

  // -------------------------------------------------------------- post: bloom, filmic tone map, grain and vignette
  const isMobile = mobile;
  let ratio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: ratio > 1.3 ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.62, 0.62, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: 0.045 }, uVig: { value: 0.58 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVig; varying vec2 vUv;
      float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv); float g = h(gl_FragCoord.xy + fract(uTime * 7.0) * 917.0) - 0.5; c.rgb += g * uGrain;
        vec2 q = vUv - 0.5; float v = smoothstep(0.86, 0.18, length(q * vec2(1.0, 1.2))); c.rgb *= mix(uVig, 1.0, v); gl_FragColor = c; }`,
  });
  composer.addPass(grade);

  // -------------------------------------------------------------- state
  const state = {
    target: 0, t: 0, paused: false, time: 0, last: performance.now(), hourShown: "",
    phone: { mode: "lock", lines: [], shown: 1, job: "", slot: "" }, name: "Example Plumbing Co.",
    lamp: 0, lampTarget: 0, autoCalled: false, pointer: new THREE.Vector2(), pointerNow: new THREE.Vector2(),
    frameAvg: 16, frames: 0, w: 0, h: 0, shift: 0,
  };
  const redrawPhone = () => { drawPhone(phoneCanvas.getContext("2d"), state.phone); phoneTex.needsUpdate = true; };
  const redrawSign = () => { drawSign(signCanvas.getContext("2d"), state.name, state.lamp > 0.5); signTex.needsUpdate = true; };
  redrawPhone(); redrawSign();
  document.fonts?.ready.then(() => { redrawPhone(); redrawSign(); });

  // -------------------------------------------------------------- sizing (renderer and composer together)
  // shift: CSS pixels to move the picture right (keeps the subject clear of copy on the left).
  function applyShift() {
    if (state.shift && state.w) camera.setViewOffset(state.w, state.h, -state.shift, 0, state.w, state.h);
    else camera.clearViewOffset();
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === state.w && h === state.h && renderer.getPixelRatio() === ratio) return;
    state.w = w; state.h = h;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    composer.setPixelRatio(ratio); composer.setSize(w, h);
    river.getRenderTarget().setSize(Math.round(w * ratio * reflScale), Math.round(h * ratio * reflScale));
    camera.aspect = w / h; camera.updateProjectionMatrix(); applyShift();
    batMat.uniforms.uScale.value = ratio * (h / 900);
  }
  const ro = new ResizeObserver(() => resize()); ro.observe(canvas);
  resize();

  // -------------------------------------------------------------- per-frame update
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3(), tc = new THREE.Color();
  function shotAt(t) {
    const i = clamp(Math.floor(t), 0, SHOTS.length - 1); const j = Math.min(i + 1, SHOTS.length - 1);
    const raw = t - i; const e = easeInOut(band(raw, 0.18, 0.92));
    const a = SHOTS[i], b = SHOTS[j];
    pos.copy(a.pos).lerp(b.pos, e); look.copy(a.look).lerp(b.look, e);
    const lift = a.pos.distanceTo(b.pos) * 0.16 * (a.id === "found" || b.id === "found" ? 0 : 1);
    pos.y += Math.sin(Math.PI * e) * lift;
    return { fov: lerp(a.fov, b.fov, e), hour: lerp(a.hour, b.hour, e) };
  }
  const bump = (t, a, b, c, d) => band(t, a, b) * (1 - band(t, c, d));
  const kitchenIdx = winList.findIndex((w) => w.kind === "kitchen");
  const kitchenBase = winList[kitchenIdx].col.clone();
  const carT = new THREE.Vector3();

  function update(dt) {
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 2.6);
    state.t = reduceMotion ? Math.round(state.target) : lerp(state.t, state.target, k);
    if (Math.abs(state.t - state.target) < 1e-4) state.t = state.target;
    const t = state.t;
    const { fov, hour } = shotAt(t);
    state.pointerNow.lerp(state.pointer, reduceMotion ? 1 : 1 - Math.exp(-dt * 3));
    tmp.set(state.pointerNow.x * 0.9, -state.pointerNow.y * 0.45, 0).applyQuaternion(camera.quaternion);
    camera.position.copy(pos).add(tmp);
    lookNow.copy(look); camera.lookAt(lookNow);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    skyMesh.position.copy(camera.position);

    // Light and sky
    const L = lightAt(hour);
    sky.top.copy(sky.nightTop).lerp(sky.duskTop, L.dusk * 0.9).lerp(sky.dawnTop, L.dawn);
    sky.hor.copy(sky.nightHor).lerp(sky.duskHor, L.dusk).lerp(sky.dawnHor, L.dawn);
    sky.glow.setRGB(0.10, 0.055, 0.04).multiplyScalar(L.night * (1 - L.dawn));
    skyMat.uniforms.uMoon.value = clamp(1 - L.dawn * 1.3, 0, 1);
    skyMat.uniforms.uSun.value = L.dawn;
    skyMat.uniforms.uStars.value = L.night * (1 - L.dawn);
    scene.fog.color.copy(sky.hor).lerp(sky.top, 0.35);
    scene.fog.density = lerp(0.0024, 0.0017, L.dawn) + bump(t, 0.4, 0.9, 2.2, 2.7) * 0.005;
    river.material.uniforms.uFog.value.copy(scene.fog.color);
    river.material.uniforms.uFogDensity.value = scene.fog.density;
    hemi.color.setRGB(0.17, 0.22, 0.4).lerp(tc.setRGB(0.9, 0.62, 0.48), L.dawn * 0.6);
    hemi.intensity = lerp(0.75, 1.4, L.dawn);
    moonLight.intensity = lerp(0.55, 1.2, L.dawn); moonLight.color.setRGB(0.62, 0.69, 0.88).lerp(tc.setRGB(1, 0.7, 0.45), L.dawn);
    moonLight.position.copy(L.dawn > 0.5 ? sunDir : moonDir).multiplyScalar(300);
    renderer.toneMappingExposure = lerp(1.05, 0.95, L.dawn);
    const nightLit = L.night * (1 - L.dawn * 0.85);
    towerMat.uniforms.uLit.value = lerp(0.3, 0.08, L.dawn);
    towerMat.uniforms.uNight.value = clamp(nightLit + 0.15, 0, 1);
    towerMat.uniforms.uSkyTop.value.copy(sky.top); towerMat.uniforms.uSkyHor.value.copy(sky.hor);
    const lampsOn = clamp(L.night * 1.2 - L.dawn * 1.4, 0, 1);
    bulbMat.color.setRGB(2.2, 1.5, 0.8).multiplyScalar(0.05 + lampsOn * 0.95);
    poolMat.uniforms.uStrength.value = lampsOn;
    winMat.color.setScalar(clamp(1 - L.dawn * 0.9, 0.1, 1));
    beaconMat.color.setRGB(3.2, 0.25, 0.15).multiplyScalar(Math.sin(state.time * 3.2) > 0.2 ? 1 : 0.06);

    // Weather, bats, found arcs
    rainMat.uniforms.uA.value = bump(t, 0.45, 0.9, 2.25, 2.7);
    rainMat.uniforms.uCam.value.copy(camera.position);
    rain.visible = rainMat.uniforms.uA.value > 0.001;
    batMat.uniforms.uA.value = 1 - band(t, 0.25, 0.75);
    bats.visible = batMat.uniforms.uA.value > 0.001;
    const found = bump(t, 2.45, 2.95, 3.35, 3.8);
    const reveal = band(t, 2.5, 3.0);
    arcs.forEach((a, i) => { a.visible = found > 0.001; a.material.uniforms.uReveal.value = clamp(reveal * 1.25 - i * 0.12, 0, 1) * found; a.material.uniforms.uTime.value = state.time; });
    pillar.visible = found > 0.001; pillarMat.uniforms.uA.value = found * clamp(reveal * 1.6 - 0.6, 0, 1) * 0.42;
    askOrb.visible = found > 0.001; askOrb.material.opacity = found;

    // Kitchen light flickers once the pipe goes (chapter 01)
    const leak = bump(t, 0.6, 1.0, 1.6, 2.1);
    const flick = leak > 0 ? 0.85 + 0.15 * Math.sin(state.time * 9.0) * Math.sin(state.time * 3.1) : 1;
    wins.setColorAt(kitchenIdx, tc.copy(kitchenBase).multiplyScalar(flick)); wins.instanceColor.needsUpdate = true;
    kitchenGlow.intensity = 26 * lampsOn * (0.4 + leak * 0.6);

    // The lamp: on when the AI answers, off again by morning
    if (!state.autoCalled && t > 1.75 && t < 2.6) {
      state.autoCalled = true;
      if (state.phone.mode === "lock") { state.phone.mode = "incoming"; redrawPhone(); }
      setTimeout(() => { if (state.phone.mode === "incoming") { state.phone.mode = "chat"; state.phone.lines = [["ai", "Thanks for calling. I'm the after-hours AI assistant, and this call is recorded."]]; state.phone.shown = 1; redrawPhone(); } state.lampTarget = 1; needsFrame = true; }, reduceMotion ? 0 : 1300);
    }
    const morning = band(t, 3.6, 4.2);
    const lampGoal = state.lampTarget * (1 - morning);
    state.lamp = lerp(state.lamp, lampGoal, reduceMotion ? 1 : 1 - Math.exp(-dt * 4));
    const wasLit = signMat.userData.lit; const litNow = state.lamp > 0.5;
    if (wasLit !== litNow) { signMat.userData.lit = litNow; redrawSign(); }
    bulbOn.color.setRGB(0.08, 0.06, 0.03).lerp(tc.setRGB(6, 4.4, 2.2), state.lamp);
    lampSpot.intensity = 60 * state.lamp; roomFill.intensity = 30 * state.lamp; streetSpill.intensity = 22 * state.lamp;
    signMat.color.setScalar(0.35 + state.lamp * 1.25);

    // Traffic
    CARS.forEach((c, i) => {
      const s = (state.time * c.speed + c.off) % 1;
      carT.copy(c.a).lerp(c.b, s);
      m4.compose(carT, q.identity(), s3.set(c.a.x === c.b.x ? 1 : 2.2, 1, c.a.x === c.b.x ? 2.2 : 1)); cars.setMatrixAt(i, m4);
    });
    cars.instanceMatrix.needsUpdate = true;
    carMat.color.setScalar(0.25 + lampsOn * 0.75);

    // Clocks
    batMat.uniforms.uTime.value = state.time; rainMat.uniforms.uTime.value = state.time; skyMat.uniforms.uTime.value = state.time;
    river.material.uniforms.uTime.value = state.time; grade.uniforms.uTime.value = state.time; towerMat.uniforms.uTime.value = state.time;
    const shown = formatHour(hour);
    if (shown !== state.hourShown) { state.hourShown = shown; onHour?.(hour, shown); }
  }

  // -------------------------------------------------------------- loop with a measured quality fallback
  let raf = 0; let needsFrame = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - state.last) / 1000); state.last = now;
    if (state.paused) return;
    if (reduceMotion && !needsFrame && Math.abs(state.t - Math.round(state.target)) < 1e-4) return;
    needsFrame = false;
    if (!reduceMotion) state.time += dt;
    update(dt);
    composer.render(dt);
    state.frames++;
    state.frameAvg = lerp(state.frameAvg, dt * 1000, 0.05);
    if (state.frames > 90 && state.frameAvg > 30 && ratio > 0.8) { ratio = Math.max(0.75, ratio - 0.25); state.frames = 0; state.w = 0; resize(); }
  }
  raf = requestAnimationFrame(frame);

  const onPointer = (e) => { if (e.pointerType !== "mouse") return; state.pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5); };
  addEventListener("pointermove", onPointer, { passive: true });

  return {
    setProgress(t) { state.target = clamp(t, 0, SHOTS.length - 1); needsFrame = true; },
    snap() { state.t = state.target; needsFrame = true; },
    setShift(px) { state.shift = px || 0; applyShift(); needsFrame = true; },
    setName(name) { state.name = name || "Example Plumbing Co."; redrawSign(); needsFrame = true; },
    setCall({ lines, job, slot }) { Object.assign(state.phone, { lines, job, slot }); },
    setPhone(mode, shown = 1) {
      state.phone.mode = mode; state.phone.shown = shown; state.autoCalled = true;
      if (mode === "chat" || mode === "booked") state.lampTarget = 1;
      if (mode === "incoming" || mode === "lock") state.lampTarget = 0;
      redrawPhone(); needsFrame = true;
    },
    setHour(_h, ms = 0) { return new Promise((r) => setTimeout(r, reduceMotion ? 0 : Math.min(ms, 600))); },
    flyTo(_name, ms = 0) { return new Promise((r) => setTimeout(r, reduceMotion ? 0 : Math.min(ms, 300))); },
    pause(p) { state.paused = !!p; if (!p) { state.last = performance.now(); needsFrame = true; } },
    get ratio() { return ratio; },
    get frames() { return state.frames; },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", onPointer);
      [towers, poles, bulbs, pools, cars, canopies, trunks, bodies, roofs, wins].forEach((m) => m.dispose());
      disposables.forEach((d) => d.dispose?.());
      river.getRenderTarget().dispose(); river.material.dispose();
      composer.dispose?.(); rt.dispose(); renderer.dispose();
    },
  };
}

export function formatHour(h) {
  const hh = ((h % 24) + 24) % 24; let H = Math.floor(hh); const M = Math.floor((hh - H) * 60);
  const ap = H >= 12 ? "P.M." : "A.M."; H = H % 12 || 12;
  return `${H}:${String(M).padStart(2, "0")} ${ap}`;
}
