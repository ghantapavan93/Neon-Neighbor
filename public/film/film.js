// The 3D film page: one fixed WebGL canvas, driven by scroll through six chapters of one Austin night.
// The city itself lives in world.js. This file maps scroll to the camera, keeps the phone in the scene
// in step with the captions, and falls back to a still photo when WebGL or the 3D library can't load.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const motionOff = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const chapters = $$(".ch");
const LAST = chapters.length - 1;
const rail = $$(".rail [data-goto]");
const clock = $("[data-clock]");
const status = $("[data-status]");

// The call shown on the phone inside the scene, word for word the same as the caption.
const CALL = {
  lines: [
    ["ai", "Thanks for calling Example Plumbing Co. I'm an AI assistant, and this call is recorded."],
    ["caller", "Water's coming through my kitchen ceiling."],
    ["ai", "I'll take the details so a person can call you back first thing."],
  ],
  job: "Leak in the kitchen ceiling",
  slot: "Callback first thing",
};

// Progress runs 0..LAST. Chapter k is in place when its card sits in the middle of the screen,
// measured from each chapter's own box, so a tall chapter on a phone never pulls the camera out of step.
function progress() {
  const mid = innerHeight / 2;
  let t = 0;
  chapters.forEach((ch, k) => {
    const r = ch.getBoundingClientRect();
    if (r.top <= mid) t = k + clamp((mid - r.top) / Math.max(1, r.height) - 0.5, -0.5, 0.5);
  });
  return clamp(t, 0, LAST);
}

// What the phone in the shop shows at each point of the story.
function phoneAt(t) {
  if (t < 1.7) return ["lock", 1];
  if (t < 1.95) return ["incoming", 1];
  if (t < 3.5) return ["chat", clamp(1 + Math.floor((t - 1.95) / 0.3), 1, CALL.lines.length)];
  return ["morning", 1];
}

let world = null;
let phoneKey = "";
let active = -1;
let raf = 0;

function apply() {
  raf = 0;
  const t = progress();
  const now = Math.round(t);
  if (now !== active) {
    active = now;
    chapters.forEach((ch, k) => ch.classList.toggle("on", k === now));
    rail.forEach((b, k) => b.setAttribute("aria-current", String(k === now)));
  }
  if (t > 0.15) $("[data-hint]")?.classList.add("gone");
  if (!world) return;
  world.setProgress(t);
  if (motionOff()) world.snap();
  const [mode, shown] = phoneAt(t);
  const key = `${mode}:${shown}`;
  if (key !== phoneKey) { phoneKey = key; world.setPhone(mode, shown); }
}
const ask = () => { if (!raf) raf = requestAnimationFrame(apply); };

// Keep the subject of each shot clear of the captions on wide screens.
const shift = () => world?.setShift(innerWidth >= 960 ? Math.round(innerWidth * 0.16) : 0);

rail.forEach((b) => b.addEventListener("click", () => {
  chapters[Number(b.dataset.goto)].scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "center" });
}));
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", () => { shift(); ask(); });
document.addEventListener("visibilitychange", () => world?.pause(document.hidden));

function still(reason) {
  document.body.classList.add("is-still");
  status.textContent = reason;
  console.warn(`3D film: ${reason}`);
}

async function start() {
  apply();
  const probe = document.createElement("canvas");
  if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) { still("This browser can't show 3D, so here's the night as a photo."); return; }
  try {
    const { mountWorld } = await import("./world.js");
    world = mountWorld($(".scene"), {
      reduceMotion: motionOff(),
      mobile: innerWidth < 760 || !matchMedia("(hover: hover) and (pointer: fine)").matches,
      onHour: (_h, label) => { clock.textContent = label; },
    });
  } catch (err) {
    console.error(err);
  }
  if (!world) { still("The 3D city couldn't load, so here's the night as a photo."); return; }
  world.setCall(CALL);
  world.setPhone("lock");
  shift();
  phoneKey = "";
  apply();
  world.snap();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.body.classList.add("is-ready");
    status.textContent = "";
  }));
}

start();
