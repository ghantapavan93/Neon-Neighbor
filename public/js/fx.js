// Neon Neighbor v18: visual effects. No copy lives here.
// Every effect asks `motionOff()` first, pauses while it is offscreen or the tab is hidden,
// and leaves the plain page working when the browser can't run it.

const hoverPointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

// Re-run `fn` whenever the visitor flips the site's motion toggle (html[data-motion]).
function onMotionChange(fn) {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => mo.disconnect();
}

// ---------------------------------------------------------------- hero light field (WebGL)
const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
// Slow, domain-warped light behind the hero: night ink, lamp-yellow seams, a cool blue haze,
// and a soft pool of light that follows the pointer. Kept dark so white type stays readable.
const FRAG = `precision mediump float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uEnergy;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p * 1.3 + vec2(0.0, t)), fbm(p * 1.3 + vec2(5.2, -t)));
  vec2 r = vec2(fbm(p * 1.5 + 2.2 * q + vec2(1.7, 9.2) + 1.4 * t), fbm(p * 1.5 + 2.2 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.15 + 2.4 * r);
  vec3 ink = vec3(0.047, 0.067, 0.165), deep = vec3(0.10, 0.13, 0.32);
  vec3 lamp = vec3(1.0, 0.80, 0.25), ember = vec3(1.0, 0.45, 0.30), cool = vec3(0.45, 0.52, 1.0);
  vec3 col = mix(ink, deep, smoothstep(0.2, 0.9, f));
  col += cool * pow(clamp(r.x, 0.0, 1.0), 2.5) * 0.36;
  col += ember * pow(clamp(q.y, 0.0, 1.0), 4.0) * 0.16;
  // Flowing contour lines of light, strongest toward the edges so the headline sits on calm ink.
  float edge = smoothstep(0.18, 0.95, length((p - vec2(0.0, 0.04)) * vec2(0.72, 1.3)));
  float k = mix(0.26, 1.0, edge) * uEnergy;
  float c1 = pow(1.0 - abs(fract(f * 6.0 + t * 2.0) - 0.5) * 2.0, 26.0);
  float c2 = pow(1.0 - abs(fract(r.y * 5.0 - t * 1.4) - 0.5) * 2.0, 34.0);
  col += lamp * c1 * 0.5 * k + ember * c2 * 0.26 * k;
  col += lamp * pow(smoothstep(0.62, 1.0, f), 2.0) * 0.3 * k;
  vec2 m = (uMouse * uRes - 0.5 * uRes) / uRes.y;
  float d = length(p - m);
  col += lamp * 0.2 * exp(-d * d * 7.0) * uEnergy + ember * 0.07 * exp(-d * d * 1.6) * uEnergy;
  col *= 0.8 + 0.3 * smoothstep(1.4, 0.0, length(p - vec2(0.0, 0.3)));
  col += (hash(gl_FragCoord.xy + fract(uTime * 0.37)) - 0.5) * 0.03;
  gl_FragColor = vec4(min(col, vec3(0.72)), 1.0);
}`;

export function heroField(canvas, { motionOff }) {
  if (!canvas) return null;
  let gl = null;
  try { gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false }); } catch { gl = null; }
  if (!gl) { canvas.remove(); return null; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT); const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs) { canvas.remove(); return null; }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "uRes"); const uTime = gl.getUniformLocation(prog, "uTime");
  const uMouse = gl.getUniformLocation(prog, "uMouse"); const uEnergy = gl.getUniformLocation(prog, "uEnergy");

  // Half-resolution backing store: the field is soft, so this costs nothing visible and saves most of the work.
  const scale = Math.min(devicePixelRatio || 1, 1.5) * 0.5;
  const size = () => {
    const w = Math.max(2, Math.round(canvas.clientWidth * scale)); const h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const mouse = { x: 0.5, y: 0.62, tx: 0.5, ty: 0.62 };
  let raf = 0; let onScreen = true; let start = performance.now(); let energy = 0; let dead = false;
  const frame = (now) => {
    raf = 0; if (dead) return;
    size();
    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
    energy += (1 - energy) * 0.03;
    const still = motionOff();
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, still ? 40 : (now - start) / 1000 + 40);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uEnergy, still ? 1 : energy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add("on");
    if (!still && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const host = canvas.parentElement;
  const move = (e) => {
    const r = host.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = 1 - (e.clientY - r.top) / r.height;
  };
  if (hoverPointer()) host.addEventListener("pointermove", move, { passive: true });
  const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => { onScreen = en[en.length - 1].isIntersecting; if (onScreen) kick(); }) : null;
  io?.observe(canvas);
  const ro = "ResizeObserver" in window ? new ResizeObserver(kick) : null;
  ro?.observe(canvas);
  const vis = () => { if (!document.hidden) kick(); };
  document.addEventListener("visibilitychange", vis);
  const lost = (e) => { e.preventDefault(); dead = true; canvas.classList.remove("on"); };
  canvas.addEventListener("webglcontextlost", lost);
  const offMotion = onMotionChange(kick);
  kick();
  return () => {
    dead = true; cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); offMotion();
    document.removeEventListener("visibilitychange", vis); host.removeEventListener("pointermove", move);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

// ---------------------------------------------------------------- the hero device rises and tilts
// It starts leaning back and settles flat as the page scrolls; with a mouse, it leans toward the pointer.
export function deviceRise(wrap, { motionOff }) {
  const dev = wrap?.querySelector(".device"); if (!dev) return null;
  let raf = 0; let tx = 0; let ty = 0;
  const set = () => {
    raf = 0;
    if (motionOff()) { dev.style.removeProperty("--rise"); dev.style.removeProperty("--tx"); dev.style.removeProperty("--ty"); return; }
    const r = wrap.getBoundingClientRect(); const vh = innerHeight || 800;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
    dev.style.setProperty("--rise", `${((1 - p) * 20).toFixed(2)}deg`);
    dev.style.setProperty("--tx", `${tx.toFixed(2)}deg`); dev.style.setProperty("--ty", `${ty.toFixed(2)}deg`);
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(set); };
  const move = (e) => {
    const r = dev.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 7; ty = -((e.clientY - r.top) / r.height - 0.5) * 5; ask();
  };
  const leave = () => { tx = 0; ty = 0; ask(); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  if (hoverPointer()) { dev.addEventListener("pointermove", move, { passive: true }); dev.addEventListener("pointerleave", leave); }
  const offMotion = onMotionChange(ask);
  set();
  return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); dev.removeEventListener("pointermove", move); dev.removeEventListener("pointerleave", leave); offMotion(); };
}

// ---------------------------------------------------------------- hero letters warm up near the pointer
// Letters within a short reach of the mouse glow white-hot; the rest keep their lamp-yellow glow.
export function letterGlow(h1, { motionOff }) {
  const spans = h1 ? [...h1.querySelectorAll(".ignite > span")] : [];
  if (!spans.length || !hoverPointer()) return null;
  const host = h1.closest("section") || h1;
  let pts = null; let raf = 0; let ev = null;
  const measure = () => { pts = spans.map((s) => { const r = s.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]; }); };
  const clear = () => spans.forEach((s) => s.style.removeProperty("--g"));
  const apply = () => {
    raf = 0; if (motionOff()) { clear(); return; }
    if (!pts) measure();
    spans.forEach((s, i) => { const g = Math.max(0, 1 - Math.hypot(pts[i][0] - ev.pageX, pts[i][1] - ev.pageY) / 240); s.style.setProperty("--g", g.toFixed(2)); });
  };
  const move = (e) => { ev = e; if (!raf) raf = requestAnimationFrame(apply); };
  const reset = () => { pts = null; };
  host.addEventListener("pointermove", move, { passive: true }); host.addEventListener("pointerleave", clear);
  addEventListener("resize", reset);
  return () => { cancelAnimationFrame(raf); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", clear); removeEventListener("resize", reset); };
}

// ---------------------------------------------------------------- pointer light on cards, magnetic buttons
// One delegated listener for the whole site. Dark and photo cards get a soft glare where the pointer is;
// large lamp-yellow buttons lean a few pixels toward it. Mouse and trackpad only.
const GLARE = ".icard, .wcard, .grad, .cap, .np-pic, .bld-card";
const MAGNET = ".btn-neon.btn-l";
const TILT = ".icard, .wcard";
export function initPointerFx({ motionOff }) {
  if (!hoverPointer()) return;
  let raf = 0; let ev = null; let magnet = null; let tilted = null;
  const reset = (b) => { b.style.removeProperty("--mgx"); b.style.removeProperty("--mgy"); };
  const untilt = () => { tilted?.style.removeProperty("--tilt"); tilted = null; };
  addEventListener("pointermove", (e) => {
    ev = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; const t = ev.target; if (!(t instanceof Element)) return;
      if (motionOff()) { if (magnet) { reset(magnet); magnet = null; } untilt(); return; }
      const card = t.closest(GLARE);
      if (card) {
        if (!card.querySelector(":scope > .fx-glare")) card.insertAdjacentHTML("beforeend", '<i class="fx-glare" aria-hidden="true"></i>');
        const r = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${Math.round(ev.clientX - r.left)}px`); card.style.setProperty("--sy", `${Math.round(ev.clientY - r.top)}px`);
      }
      // Photo cards lean toward the pointer, a few degrees at most, around an axis through their centre.
      const tc = t.closest(TILT);
      if (tilted && tilted !== tc) untilt();
      if (tc) {
        const r = tc.getBoundingClientRect(); const nx = (ev.clientX - r.left) / r.width - 0.5; const ny = (ev.clientY - r.top) / r.height - 0.5;
        const deg = Math.min(7, Math.hypot(nx, ny) * 12);
        tc.style.setProperty("--tilt", `${(-ny).toFixed(3)} ${nx.toFixed(3)} 0 ${deg.toFixed(2)}deg`); tilted = tc;
      }
      const b = t.closest(MAGNET);
      if (magnet && magnet !== b) { reset(magnet); magnet = null; }
      if (b) {
        const r = b.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2); const dy = ev.clientY - (r.top + r.height / 2);
        b.style.setProperty("--mgx", `${(dx * 0.18).toFixed(1)}px`); b.style.setProperty("--mgy", `${(dy * 0.28).toFixed(1)}px`);
        magnet = b;
      }
    });
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (magnet) { reset(magnet); magnet = null; } untilt(); });
}

// ---------------------------------------------------------------- page transitions
// Cross-fades one page into the next with the View Transitions API where the browser has it.
// The swap itself stays synchronous inside the callback, so the router doesn't change shape.
export function withTransition(swap, { motionOff }) {
  if (!document.startViewTransition || motionOff() || document.hidden) { swap(false); return; }
  // A quick second click skips the first transition. The browser still runs its swap; only the animation is dropped,
  // and `ready`/`finished` reject, so those two are caught. A real error inside the swap still surfaces
  // through `updateCallbackDone`, which is left alone on purpose.
  let vt;
  try { vt = document.startViewTransition(() => swap(true)); } catch { swap(false); return; }
  vt.ready?.catch(() => {}); vt.finished?.catch(() => {});
}

// ---------------------------------------------------------------- typewriter
// Types `text` into `el` over about `ms`. Returns a stop function that finishes the text at once.
export function typeInto(el, text, ms, { motionOff }) {
  if (!el) return () => {};
  if (motionOff()) { el.textContent = text; return () => {}; }
  let raf = 0; const t0 = performance.now(); const n = [...text].length; const chars = [...text];
  const step = (now) => {
    const k = Math.min(n, Math.round(((now - t0) / ms) * n));
    el.textContent = chars.slice(0, k).join("");
    raf = k < n ? requestAnimationFrame(step) : 0;
  };
  el.textContent = ""; raf = requestAnimationFrame(step);
  return () => { cancelAnimationFrame(raf); el.textContent = text; };
}
