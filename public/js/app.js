// Neon Neighbor: hash-routed site. Content lives in n-data.js; this file renders and wires it.
import {
  BRAND, FILM_URL, HERO_ART, ABOUT_OWNS, PATHWAYS, STATUS_MEANING, CASE_LEDGER, PLAN_SKIP_WHY, SANDBOX, PASSPORT, PRODUCT_MORE, CASE_HERO, CASE_STOCK, SITE_HOST, TRADE_SAMPLES, WORK_TRADES, PHOTOS, SERVICES, SERVICE_PLAN, INDUSTRIES, WORK, OUTCOMES, PROMISES, COMPARE,
  HOME_FAQ, TOOLS, PROFILE_CHECKS, PLAN_STEPS, PLAN_MAP, CHAT_RULES,
  PILLARS, PRODUCTS, SIGNALS, SIGNAL_WHO, SIGNAL_BIZ, PROCESS, LEAK_CHECKS, PR_MOMENTS, PR_FACTS, SOLUTIONS, SOLUTION_NOTES, GLOSSARY,
  PROBLEMS, PILLAR_DEPTH, JOURNEY, TRUST, SEASONS, IND_FAQ, GUIDES, TRY_IT,
  CREDO, PILLAR_CREDO, SCORECARD, ONE_CREW, LIT_UP, QUOTE_SOURCES,
  AI_PHOTOS, SERVICE_MEDIA, PRODUCT_PHOTO, MOCK_ALT, NINE_PM, EDGE_CALLS, DEMO_LEVELS, LIT_GOALS, AUDIT_LEVELS, AI_EVAL, FUNNEL, APPROVAL_STATES, ONBOARDING, REPORT_QS, BRAND_LINES, PRESSROOM,
  BUILDER, AUSTIN_NOW, NIGHT_STORY,
  PROBLEM_PHOTO, OUTCOME_PHOTO, SIGNAL_PHOTO, LIVE_LINE, LIVE_WORK, PRODUCT_DEEP, CALL_SAMPLE, PLAN_NEXT,
} from "./data.js";
import { heroField, deviceRise, initPointerFx, withTransition, typeInto, letterGlow } from "./fx.js";

// ---------------------------------------------------------------- helpers
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Motion preference: an explicit visitor choice (html[data-motion]) wins over the operating-system setting.
const MOTION_KEY = "nn-motion";
const osReduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const motionOff = () => { const pref = document.documentElement.dataset.motion; return pref ? pref === "reduce" : osReduce(); };
function setMotionPref(reduce) {
  const root = document.documentElement;
  // Choosing what the system already asks for clears the override, so the site follows the system again.
  if (reduce === osReduce()) delete root.dataset.motion; else root.dataset.motion = reduce ? "reduce" : "allow";
  try { if (root.dataset.motion) localStorage.setItem(MOTION_KEY, root.dataset.motion); else localStorage.removeItem(MOTION_KEY); } catch { /* storage blocked: the choice lasts this visit */ }
}
function loadMotionPref() {
  try { const v = localStorage.getItem(MOTION_KEY); if (v === "reduce" || v === "allow") document.documentElement.dataset.motion = v; } catch { /* storage blocked */ }
}
const EXT = 'target="_blank" rel="noopener"';
// The 3D film opens in a new tab only when it lives on another site; on the same site it opens in place.
const FILM_EXT = /^https?:/.test(FILM_URL) ? EXT : "";
// Slug maps have no prototype, so #/services/constructor can't resolve to a built-in.
const bySlug = (list) => Object.assign(Object.create(null), Object.fromEntries(list.map((x) => [x.slug, x])));
const SVC = bySlug(SERVICES);
const IND = bySlug(INDUSTRIES);
const WRK = bySlug(WORK);
const PRD = bySlug(PRODUCTS);
const PIL = bySlug(PILLARS);
const productsOf = (pillar) => PRODUCTS.filter((p) => p.pillar === pillar);

const ICONS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  hammer: "M10 6l4-4 6 6-4 4zM12 10l-8 8 2 2 8-8",
  ruler: "M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2",
  back: "M19 12H5M11 6l-6 6 6 6",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  chevron: "M6 9l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  play: "M8 5.5v13l11-6.5z",
  pause: "M8 5v14M16 5v14",
  phone: "M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  chat: "M4 5h16v11H9l-5 4z",
  send: "M4 12l16-8-6 16-2.5-6.5z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  fan: "M10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM12 10c0-4 1-6 3.5-6S18 7 12 10zM14 12c4 0 6 1 6 3.5S17 18 14 12zM12 14c0 4-1 6-3.5 6S6 17 12 14zM10 12c-4 0-6-1-6-3.5S7 6 10 12z",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6z",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  broom: "M15 3l-4 10M6 13h10l2 8H4zM8 17v4M12 17v4",
  leaf: "M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l7-7",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  store: "M4 9l1.5-5h13L20 9M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0zM5 13v7h14v-7M10 20v-4h4v4",
  utensils: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 3-3 6v3h3v9",
  scissors: "M3.5 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3.5 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8 8.5l12 9M8 15.5l12-9",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3.5 6",
  layers: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
  shield: "M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z",
  volume: "M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11",
  stop: "M7 7h10v10H7z",
  chart: "M4 20V11M10 20V5M16 20v-8M21 20H3",
  mail: "M3.5 6h17v12h-17zM4 7l8 6 8-6",
};
// A name at the end of a sentence: "Example Plumbing Co." + "." must not print two periods.
const endName = (n) => String(n).replace(/\.$/, "");
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name] || ICONS.spark}"/></svg>`;
const photo = (name, { sizes = "100vw", decor = false, eager = false } = {}) =>
  `<img src="/img/${name}-1600.webp" srcset="/img/${name}-800.webp 800w, /img/${name}-1600.webp 1600w" sizes="${sizes}" alt="${decor ? "" : esc(PHOTOS[name] || "")}" loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async">${AI_PHOTOS.includes(name) ? '<span class="ai-img">AI image</span>' : ""}`;
function btn(label, href, { v = "ink", size = "", attrs = "", tile = true, cls = "" } = {}) {
  const c = `btn btn-${v} ${size ? "btn-" + size : ""} ${tile ? "" : "no-tile"} ${cls}`;
  // K11: labels are text, escaped here, so no caller can inject markup through a label.
  const inner = `<span>${esc(label)}</span>${tile ? `<span class="tile">${icon(href && href.startsWith("http") ? "external" : "arrow")}</span>` : ""}`;
  return href ? `<a class="${c}" href="${href}" ${attrs}>${inner}</a>` : `<button type="button" class="${c}" ${attrs}>${inner}</button>`;
}
const arrowLink = (label, href, attrs = "") => `<a class="link-arrow" href="${href}" ${attrs}>${esc(label)}<span class="chip-a">${icon(href.startsWith("http") ? "external" : "arrow")}</span></a>`;
const statusTag = (s) => {
  const k = /live|taking|with every/i.test(s) ? "live" : /built/i.test(s) ? "built" : /progress/i.test(s) ? "progress" : /concept/i.test(s) ? "concept" : "ok";
  return `<span class="tag tag-${k}">${esc(s)}</span>`;
};
const h1Lines = (lines, hlLast = true) => lines.map((l, i) => (i === lines.length - 1 && hlLast ? `<span class="hl">${esc(l)}</span>` : esc(l))).join("<br>");

// A usable way to reply: an email address, or a phone number with 7 to 15 digits.
const reachOk = (v) => {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return true;
  const digits = (v.match(/\d/g) || []).length;
  return /^[\d\s()+.-]+$/.test(v) && digits >= 7 && digits <= 15;
};

// The browser's own speech voices, used when no voice service is on. Null when the browser can't speak.
function browserVoice() {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance !== "function") return null;
  synth.getVoices(); // starts loading the voice list
  return {
    speak(text, { voice } = {}) {
      const voices = synth.getVoices().filter((v) => /^en\b/i.test(v.lang));
      if (!voices.length) return Promise.reject(Object.assign(new Error("No English voice"), { code: "unavailable" }));
      return new Promise((resolve, reject) => {
        const u = new SpeechSynthesisUtterance(text);
        u.voice = voices[voice === "rounded" && voices.length > 1 ? 1 : 0]; u.lang = u.voice.lang;
        // If speech never starts, give up on this line so the sample falls back to text.
        // If it starts but never fires "end" (some browsers), the second guard keeps it moving.
        let guard = setTimeout(() => { synth.cancel(); reject(Object.assign(new Error("Speech didn't start"), { code: "unavailable" })); }, 2500);
        u.onstart = () => { clearTimeout(guard); guard = setTimeout(resolve, 2000 + text.length * 80); };
        u.onend = () => { clearTimeout(guard); resolve(); };
        u.onerror = (e) => {
          clearTimeout(guard);
          if (e.error === "interrupted" || e.error === "canceled") resolve();
          else reject(Object.assign(new Error(e.error), { code: e.error }));
        };
        synth.speak(u);
      });
    },
    stop() { synth.cancel(); },
  };
}

// ---------------------------------------------------------------- optional AI and voice
// This build has no in-page AI service, so getSample resolves to null and every AI feature falls back
// to its rule-based version, and says so. Voice uses the browser's own speech voices, where it has any.
const getSample = () => Promise.resolve(null);
const getTts = () => Promise.resolve(browserVoice());

// Labels follow the real AI state. Where no live AI is on, every [data-ai-off] element says so instead.
const RULES_NOTE = "Rules demo: our live AI is off here, so simple rules read what you typed. Check every word.";
function aiLabels(root) {
  getSample().then((smp) => {
    if (smp) return;
    $$("[data-ai-off]", root).forEach((el) => {
      (el.matches(".btn") ? el.firstElementChild : el).textContent = el.dataset.aiOff;
      el.classList.remove("tag-built");
    });
  });
}

// ---------------------------------------------------------------- UI mocks (all clearly samples)
const NOTIFY_DEFAULT = [["hot", "Urgent · now", "No AC, elderly caller. Sent to the on-call tech."], ["", "Morning summary", "Two quote requests for the office."], ["quiet", "No alert", "One spam call screened out."]];
// The trade whose sample text the mock-ups show. Industry pages set it while they render.
let tradeKey = null;
const tx = () => TRADE_SAMPLES[tradeKey] || TRADE_SAMPLES.plumbing;
// On an industry page, sample photos show that trade instead of the default plumbing shot.
const tradePhoto = () => (tradeKey && IND[tradeKey]?.photo ? ` style="background-image:url(/img/${IND[tradeKey].photo}-800.webp)"` : "");

const mocks = {
  site: (name = tx().name) => `<div class="mock m-browser" aria-hidden="true"><div class="m-top"><i></i><i></i><i></i><span class="m-url">${esc(name.toLowerCase().replace(/[^a-z]+/g, ""))}.com</span></div><div class="m-body"><div class="m-hero">${esc(name)}<br>Fast, friendly, local.</div><div class="m-lines"><i></i><i></i><i></i></div><span class="m-btn">Call now</span></div></div>`,
  answer: (name = tx().name) => `<div class="mock m-answer" aria-hidden="true"><div class="m-q">${icon("search")} ${esc(tx().ask)}</div><div class="m-a"><b>AI answer · sample</b><span class="hit">${esc(name)} <span class="stars">Open now</span></span><span class="fine">Sample. Real AI answers vary.</span></div></div>`,
  call: (name = tx().name) => `<div class="mock mock-dark m-call" aria-hidden="true"><span class="t">00:48 · sample call</span><b>${esc(name)}</b><span class="wave">${"<i></i>".repeat(9)}</span><p>"I'm the after-hours AI assistant, and this call is recorded."</p><span class="keys"><span>${icon("volume")}</span><span>${icon("mic")}</span><span class="end">${icon("phone")}</span></span></div>`,
  job: (title = tx().job) => `<div class="mock m-job" aria-hidden="true"><p class="label">Job card · sample</p><h5>${esc(title)}</h5><ul><li>${icon("check")}${esc(tx().jobStep)}</li><li>${icon("check")}Callback request noted for the morning</li><li>${icon("check")}Transcript and recording attached</li></ul><div class="acc"><span>Later</span><span class="go">Call back</span></div></div>`,
  press: () => `<div class="mock m-press" aria-hidden="true"><div class="mast"><span>THE LOCAL PAGE</span><span>SAMPLE</span></div><h5>${esc(tx().press)}</h5><div class="ph"></div><small>Sample headline. Editors decide what runs.</small></div>`,
  chat: () => `<div class="mock m-chat" aria-hidden="true"><div class="who"><span class="av">AI</span><div><b>Website assistant</b><small>An AI. Answers from your own facts.</small></div></div><span class="bub me">${esc(tx().chatQ)}</span><span class="bub ai">${esc(tx().chatA)}</span><span class="bub me">Yes please</span></div>`,
  care: () => `<div class="mock m-care" aria-hidden="true"><p class="label" style="padding:2px 2px 4px">Monthly check · sample</p><div class="r">Site speed<span class="ok">${icon("check")}Good</span></div><div class="r">Forms tested<span class="ok">${icon("check")}Working</span></div><div class="r">AI answers reviewed<span class="ok">${icon("check")}12 fixed</span></div><div class="r">Backups<span class="ok">${icon("check")}Done</span></div></div>`,
  video: () => `<div class="mock m-video" aria-hidden="true"><span class="big-play">${icon("play")}</span><span class="cap">AI-made · 0:30 · sample</span></div>`,
  rec: (at) => `<div class="rec" aria-hidden="true"><span class="mk"><i></i></span><div class="rec-card"><div class="top"><span>Front Desk<span class="ai">AI</span>&amp; caller</span><span>${esc(/^\d{1,2}:\d{2} [AP]M$/.test(at || "") ? at : "9:04 PM")}</span></div><div class="sub">Sample after-hours call</div><div class="bot"><span class="knob"></span><span class="bars">${Array.from({ length: 46 }, (_, i) => `<i style="height:${6 + Math.round(22 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))}px"></i>`).join("")}</span><span class="dur">0:42</span></div></div></div>`,
};

// Product mocks share a small kit: header row, rows, tags, fine print. Every one is labelled as a sample.
const mkH = (l, r = "Sample") => `<div class="mk-h"><span>${l}</span><span>${r}</span></div>`;
const mkT = (t, k = "") => `<span class="mk-t ${k}">${t}</span>`;
const mkR = (l, r = "", sub = "") => `<div class="mk-r"><span>${l}${sub ? `<small>${sub}</small>` : ""}</span>${r}</div>`;
const mkF = (t) => `<span class="mk-f">${t}</span>`;
const mk = (cls, body, dark = false) => `<div class="mock mkit ${cls}${dark ? " mock-dark" : ""}" aria-hidden="true">${body}</div>`;
Object.assign(mocks, {
  brief: (name = tx().name) => mk("m-brief", `${mkH("Story brief")}<b class="mk-title">${esc(name)}: what's true and new</b>${mkR("Facts checked with the owner", mkT("Done", "ok"))}${mkR("Three angles drafted", mkT("Amy picks", "wait"))}${mkR("Photos you own", mkT("4 ready", "ok"))}${mkF("Example brief. Not a real client.")}`),
  angles: () => mk("m-angles", `${mkH("Story angles", "AI draft")}${mkR("1. A first for the neighborhood", mkT("Amy's pick", "ai"))}${mkR("2. The people behind the work")}${mkR("3. A tip for this season")}${mkF("AI drafts. A person chooses and checks every fact.")}`),
  kit: () => mk("m-kit", `${mkH("Pressroom", "yoursite.com/press")}<div class="mk-photos"><i class="p1"></i><i class="p2"></i><i class="p3"></i></div>${mkR("Fact sheet", mkT("PDF"))}${mkR("Owner bio", mkT("Ready", "ok"))}${mkR("Press contact", mkT("Approved email"))}`),
  launch: () => mk("m-launch", `${mkH("Launch plan")}${mkR("3 weeks out", mkT("Amy", "ai"), "Pitch long-lead press")}${mkR("1 week out", mkT("Draft", "wait"), "Calendars and newsletters")}${mkR("Launch day", mkT("You", "ok"), "Photos, posts, profile update")}${mkR("Week after", mkT("Amy", "ai"), "Thank-yous and one follow-up")}`),
  avatar: () => mk("m-avatar", `<div class="av-frame"><span class="av-head"></span><span class="av-body"></span><span class="ai-badge">AI-made video</span><span class="big-play">${icon("play")}</span></div><p class="av-cap">"Hi, I'm the owner's AI avatar, made with their OK. Here's a quick tip for this season."</p>`),
  post: (name = tx().name) => mk("m-post", `<div class="mk-who"><span class="av">${esc(name[0] || "E")}</span><span><b>${esc(name)}</b><small>Draft · waiting for your OK</small></span></div><div class="mk-img"${tradePhoto()}></div><div class="m-lines"><i></i><i></i></div><div class="mk-acts"><span class="mk-b">Approve</span><span class="mk-b soft">Edit</span></div>`),
  profile: (name = tx().name) => mk("m-profile", `<div class="mk-img"${tradePhoto()}></div><b class="mk-title">${esc(name)}</b><span class="mk-sub"><span class="open">Open</span> · ${esc(tx().hours)} · ${esc(tx().kind)}</span><span class="stars"><small>Your real reviews show here</small></span><div class="mk-acts">${["Call", "Directions", "Website"].map((t) => `<span class="mk-b soft">${t}</span>`).join("")}</div>`),
  serp: (name = tx().name) => mk("m-serp", `<div class="m-q">${icon("search")} ${esc(tx().search)}</div><div class="res hit"><small>${esc(name.toLowerCase().replace(/[^a-z]+/g, ""))}.com › ${esc(tx().town.toLowerCase().replace(/[^a-z]+/g, "-"))}</small><b>${esc(tx().page)}</b><span class="m-lines"><i></i></span></div><div class="res"><small>example.com</small><b>${esc(tx().topic)}</b><span class="m-lines"><i></i></span></div>${mkF("Sample results. Rankings can't be promised.")}`),
  review: (name = tx().name) => mk("m-review", `${mkH("Review ask", "Email")}<b class="mk-title">How did we do?</b><p class="mk-p">Thanks for choosing ${esc(endName(name))}. Would you share a quick review? It helps neighbors find us.</p><span class="mk-b">Leave a review</span>${mkF("Sent by your team to every customer, not just the happy ones.")}`),
  blog: () => mk("m-blog", `${mkH("Blog post", "Draft")}<b class="mk-title">${esc(tx().blog)}</b><div class="m-lines"><i></i><i></i><i></i></div><div class="mk-acts">${mkT("From a real job", "ok")}${mkT("Your photos")}${mkT("Waiting for your OK", "wait")}</div>`),
  ad: (name = tx().name) => mk("m-ad", `<small class="spon">Sponsored · sample</small><b class="mk-title">${esc(name)}: ${esc(tx().adHead)}</b><p class="mk-p">${esc(tx().adLine)}</p><div class="mk-acts">${tx().adTags.map((x) => mkT(esc(x))).join("")}</div>${mkR("Daily spend", mkT("You set it", "wait"))}`),
  form: () => mk("m-form", `${mkH("Quote request")}<label>What's going on?<span class="fld">${esc(tx().issue)}</span></label><label>Photos<span class="thumbs"><i></i><i></i><i class="add">+</i></span></label><label>Address<span class="fld">${esc(tx().street)}, ${esc(tx().town)}</span></label><span class="mk-b">Send to the team</span>${mkF("Goes straight to your phone and your CRM.")}`),
  gallery: () => mk("m-gallery", `${mkH("Project gallery")}<div class="g-grid"><i class="p1"><span>${esc(tx().gallery[0])}</span></i><i class="p2"><span>${esc(tx().gallery[1])}</span></i><i class="p3"><span>${esc(tx().gallery[2])}</span></i><i class="p4"><span>${icon("play")}</span></i></div>`),
  audit: () => mk("m-audit", `${mkH("Site check")}${mkR("Menu on phones", mkT("Broken", "hot"))}${mkR("Phone number", mkT("Hidden", "hot"))}${mkR("Contact form", mkT("Broken", "hot"))}${mkR("Domain and email", mkT("OK", "ok"))}${mkF("Example report. Not a real client.")}`),
  route: () => mk("m-route", `<div class="rt-in">${icon("phone")} Incoming call</div><div class="rt-lines">${[["Patio question", "Patio team"], ["Vending question", "Vending owner"], ["Lights question", "Lights crew"]].map(([a, b]) => `<div class="rt"><span>${a}</span>${icon("arrow")}<b>${b}</b></div>`).join("")}</div>${mkF("Each business has its own facts and its own person.")}`, true),
  sms: (name = tx().name) => mk("m-sms", `${mkH("Text messages", name)}<span class="bub me">${esc(tx().smsQ)}</span><span class="bub ai">Hi, I'm the AI assistant for ${esc(endName(name))}. ${esc(tx().smsA)}</span><span class="bub me">Yes please</span><span class="bub ai">Done. A person will call you to confirm.</span>${mkF("Replies only to people who texted first. Reply STOP to opt out.")}`),
  email: () => mk("m-email", `${mkH("Inbox")}${mkR(esc(tx().emailLead), mkT("Lead", "ok"), "From a customer")}${mkR("Do you work weekends?", mkT("Question"), "From a customer")}${mkR("Cheap SEO services!!!", mkT("Spam", "hot"))}<div class="mk-draft"><b>Draft reply</b><div class="m-lines"><i></i><i></i></div><span class="mk-b">A person sends</span></div>`),
  notes: () => mk("m-notes", `${mkH("Site visit notes")}${mkR("Everyone agreed to recording", mkT("Yes", "ok"))}<b class="mk-title">Summary</b><ul class="mk-ul">${tx().notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><b class="mk-title">To-do</b><ul class="mk-ul todo">${tx().todo.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`),
  calls: () => mk("m-calls", `${mkH("Call log")}${mkR("9:04 p.m.", mkT("Callback 8 a.m.", "wait"), "Google profile")}${mkR("11:20 a.m.", mkT("Booked", "ok"), "Yard sign")}${mkR("2:45 p.m.", mkT("Quote sent", "ok"), "Website")}${mkR("4:10 p.m.", mkT("Spam", "hot"), "Unknown")}${mkF("Sample log. Callers hear when a call is recorded.")}`),
  crm: () => mk("m-crm", `<div class="mk-who"><span class="av">SC</span><span><b>Sample customer</b><small>${esc(tx().crmJob)} · ${esc(tx().town)}</small></span></div>${mkR("Called at 9:04 p.m.", mkT("AI summary", "ai"))}${mkR("Called back at 8:02 a.m.", mkT("Your team", "ok"))}${mkR("Quote sent", mkT("Waiting", "wait"))}${mkF("One record per customer. Your data stays yours.")}`),
  ticket: (title = tx().job) => mk("m-ticket", `${mkH("Ticket")}<b class="mk-title">${esc(title)}</b>${mkR("Owner", mkT("On-call tech"))}${mkR("Due", mkT("Tomorrow 8 a.m."))}${mkR("Urgency", mkT("High", "hot"))}${mkR("Summary and transcript", mkT("Attached", "ok"))}`),
  cal: () => mk("m-cal", `${mkH("This week")}<div class="cal">${["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => `<div><b>${d}</b>${i === 0 ? '<i class="cb">Callback</i>' : ""}${i === 1 || i === 3 ? '<i class="vs">Visit</i>' : ""}${i === 2 ? '<i class="cb">Callback</i><i class="vs">Visit</i>' : ""}${i === 4 ? '<i class="hold">Held</i>' : ""}</div>`).join("")}</div>${mkF("The AI can suggest a time. A person confirms every booking.")}`),
  // Default alerts are the HVAC example; the night story passes its own [kind, title, line] rows.
  // Generic callers (mockAny) pass a business name here, so anything that isn't a list of rows gets the default.
  notify: (rows) => mk("m-notify", (Array.isArray(rows) ? rows : [["hot", ...tx().alert], ...NOTIFY_DEFAULT.slice(1)]).map(([k, t, l]) => `<div class="nt${k ? ` ${k}` : ""}"><b>${esc(t)}</b><span>${esc(l)}</span></div>`).join(""), true),
  dash: () => mk("m-dash", `${mkH("This month", "Sample numbers")}<div class="tiles"><div><b>42</b><small>Calls answered</small></div><div><b>39</b><small>Called back</small></div><div><b>17</b><small>Booked</small></div></div><div class="bars">${[38, 62, 45, 80, 56, 70, 90].map((h) => `<i style="height:${h}%"></i>`).join("")}</div>${mkF("Example screen. Not a real client.")}`),
  insight: () => mk("m-insight", `${mkH("What callers ask most", "Sample")}${tx().questions.map((q, i) => [q, [34, 26, 18, 11][i] || 8]).map(([q, n]) => `<div class="iq"><span>${esc(q)}</span><i style="--w:${n * 2.4}%"></i></div>`).join("")}`),
  flow: () => mk("m-flow", `${mkH("Automation", "Logged")}${[["check", "New quote form"], ["users", "Customer record updated"], ["layers", "Ticket opened"], ["bolt", "On-call tech alerted"]].map(([ic, t], i) => `<div class="fl"><span class="ic">${icon(ic)}</span><span>${t}</span>${i < 3 ? "" : mkT("Done", "ok")}</div>`).join("")}`),
  voice: (name = tx().name) => mk("m-voice", `${mkH("Website voice assistant", "Sample")}<div class="vz"><span class="mic">${icon("mic")}</span><span class="wave">${"<i></i>".repeat(11)}</span></div><p class="vq">"Hi, I'm an AI assistant for ${esc(endName(name))}. What can I help with?"</p><span class="mk-b soft">Prefer to type?</span>`, true),
  drip: () => mk("m-drip", `${mkH("Welcome series", "Opt-in only")}${mkR("Day 0 · Welcome", mkT("Approved", "ok"), "Thanks, and what happens next")}${mkR("Day 3 · Tips", mkT("Approved", "ok"), "Three things to know about your system")}${mkR("Day 30 · Check-in", mkT("Draft", "wait"), "A seasonal reminder")}${mkF("Only to people who signed up. Unsubscribe in every email.")}`),
});
// mockFor keeps the old meaning of "call" (the recorded-call card); mockAny renders any mock by key.
const mockAny = (k, arg) => (mocks[k] || mocks.site)(arg);
const mockFor = (k, arg) => (k === "call" ? mocks.rec() : mockAny(k, arg));
// K13: a sample-screen frame that screen readers hear as one described image.
const mockLabel = (k) => `role="img" aria-label="${esc(`Sample screen: ${MOCK_ALT[k] || MOCK_ALT.site}`)}"`;

// ---------------------------------------------------------------- shared blocks
function faqBlock(items, { photoName = "call-at-dusk", title = "FAQs" } = {}) {
  return `<section class="sec p-grain panel" aria-labelledby="faq-h"><div class="wrap faq-grid">
    <div class="faq-photo rv">${photo(photoName, { sizes: "(max-width: 860px) 100vw, 40vw", decor: true })}<div class="glass-card"><b class="h-xs">Still have questions?</b><p style="margin:0;color:var(--on-ink-mute)">Ask our AI assistant. It says it's an AI, and it tells you how to reach a person.</p><button type="button" class="link-arrow" data-open-chat style="color:#fff">Chat with our AI<span class="chip-a">${icon("arrow")}</span></button></div></div>
    <div><h2 class="d-m" id="faq-h">${esc(title)}</h2><div class="faq-list">${items.map(([q, a], i) => `<details class="qa"${i === 0 ? " open" : ""}><summary>${esc(q)}<span class="chev">${icon("chevron")}</span></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join("")}</div></div>
  </div></section>`;
}
function ctaBlock({ title = ["Tell us the problem.", "We'll build the fix."], photoName = "austin-sunset" } = {}) {
  return `<section class="panel p-photo cta" aria-labelledby="cta-h"><div class="bg">${photo(photoName, { decor: true })}</div><div class="wrap">
    <div class="rv"><span class="pill">Start here</span><h2 class="d-m" id="cta-h" style="margin-top:16px;color:#fff">${title.map(esc).join("<br>")}</h2>
      <form data-cta-form><label class="sr" for="cta-name">Your business name</label><input class="field" id="cta-name" name="b" placeholder="Your business name" autocomplete="organization">${btn("Build my plan", null, { v: "neon", size: "l", attrs: 'type="submit"', cls: "btn-block" }).replace('type="button" ', "")}<p class="fine" style="margin:0">Nothing is sent. Your plan builds right on the page.</p></form></div>
    <div class="monitor rv" aria-hidden="true"><div class="scr"><p class="label">Your plan · preview</p><b class="h-xs">Example Plumbing Co.</b>${["websites", "front-desk", "get-found"].map((s) => `<div class="plan-row"><span class="ic">${icon(SVC[s].icon)}</span><div><b>${esc(SVC[s].name)}</b><small>${esc(SVC[s].menu)}</small></div>${icon("check")}</div>`).join("")}</div></div>
  </div></section>`;
}
function workCard(w, sizes = "(max-width: 860px) 82vw, 30vw") {
  const href = `#/work/${w.slug}`;
  return `<a class="wcard${/^work-/.test(w.photo) ? " is-shot" : ""}" href="${href}">${photo(w.photo, { sizes, decor: true })}<span class="pill">${esc(w.status)}</span><h3>${esc(w.title)}</h3><span class="who"><span><b>${esc(w.client)}</b><small>${w.tags.map((t) => SVC[t]?.name).filter(Boolean).join(" · ")}</small>${w.permission ? `<small class="perm">${esc(w.permission)}</small>` : ""}</span><span class="go" aria-hidden="true">${icon("arrow")}</span></span></a>`;
}
const workDisclaimer = `<p class="fine center" style="margin-top:14px">Status labels are honest: Live, Built, In progress or Concept.</p>`;
function stepsBlock() {
  return `<div class="steps steps-6">${PROCESS.map(([t, d], i) => `<div class="step rv"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div><p class="fine" style="margin-top:14px">How we propose to work. Scope, price and support terms are agreed in writing before anything starts.</p>`;
}

// A product tile shows the product's own sample screen, scaled down, so the catalog reads like a wall of real UI.
function productTile(p, { thumb = true } = {}) {
  return `<a class="ptile rv" href="#/products/${p.slug}">${thumb ? `<span class="pt-thumb" aria-hidden="true"><span class="dotgrid"></span><span class="pt-scale">${mockAny(p.mock)}</span></span>` : ""}<span class="pt-body"><span class="ic">${icon(p.icon)}</span><span><b>${esc(p.name)}</b><small>${esc(p.line)}</small></span><span class="go" aria-hidden="true">${icon("arrow")}</span></span></a>`;
}
// Industry solutions reuse the product's sample screen, with the industry's own name and description.
function solutionGrid(ind) {
  const list = SOLUTIONS[ind.slug]; if (!list) return "";
  return `<div class="ptiles ptiles-wide">${list.map(([name, desc, prod], i) => `<a class="ptile rv" id="s-${i}" href="#/products/${prod}"><span class="pt-thumb" aria-hidden="true"><span class="dotgrid"></span><span class="pt-scale">${mockAny(PRD[prod].mock)}</span></span><span class="pt-body"><span class="ic">${icon(PRD[prod].icon)}</span><span><b>${esc(name)}</b><small>${esc(desc)}</small></span><span class="go" aria-hidden="true">${icon("arrow")}</span></span></a>`).join("")}</div>${SOLUTION_NOTES[ind.slug] ? `<p class="fine" style="margin-top:14px">${esc(SOLUTION_NOTES[ind.slug])}</p>` : ""}`;
}
function pillarFacts(pl) {
  return `<dl class="pfacts">${[["What we build", pl.build], ["What people do", pl.people], ["What AI does", pl.ai], ["First thing you get", pl.first]].map(([t, d]) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
}

// The signal path: one customer, followed through press, search, website, AI and follow-through.
function signalBlock({ headless = false } = {}) {
  return `<section class="sec sig-sec" aria-labelledby="sig-h"><div class="wrap">
    ${headless ? `<h2 class="sr" id="sig-h">Follow one customer</h2>` : `<div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Interactive example</span><h2 class="d-m" id="sig-h">Follow one customer through <span class="hl">everything we build</span></h2></div>
      <p class="lead">Press gets you noticed. Search gets you found. A fast site gets you chosen. AI and a person make sure nobody waits. Pick a story and watch each step light up.</p></div>`}
    <div class="sig rv" data-sig>
      <div class="sig-top">
        <div class="sig-tabs" role="tablist" aria-label="Pick a story">${SIGNALS.map((s, i) => `<button type="button" role="tab" class="sig-tab" data-sig-story="${i}" aria-selected="${i === 0}" aria-controls="sig-stage">${icon(s.icon)}${esc(s.label)}</button>`).join("")}</div>
        <label class="sig-biz"><span>Business</span><select data-sig-biz>${SIGNAL_BIZ.map((b, i) => `<option value="${i}">${esc(b.label)}</option>`).join("")}</select></label>
      </div>
      <ol class="sig-track" data-sig-track></ol>
      <div class="sig-stage" id="sig-stage" role="tabpanel" aria-label="The story, step by step" data-sig-stage></div>
      <div class="sig-foot"><button type="button" class="pause-chip" data-sig-pause>${icon("pause")}<span>Pause</span></button><p class="fine" style="margin:0">Illustrative example. Not a real customer or client.</p></div>
    </div>
  </div></section>`;
}
function wireSignal(root) {
  const box = $("[data-sig]", root); if (!box) return null;
  const track = $("[data-sig-track]", box); const stage = $("[data-sig-stage]", box); const pauseBtn = $("[data-sig-pause]", box);
  const tabs = $$("[data-sig-story]", box); const pick = $("[data-sig-biz]", box);
  let si = 0; let bi = 0; let step = 0; let paused = motionOff(); let visible = false; let timer = null;
  const biz = () => SIGNAL_BIZ[bi];
  const fill = (t) => esc(t).replace(/\{(\w+)\}/g, (_, k) => esc(biz()[k] ?? ""));
  const steps = () => SIGNALS[si].steps;
  const tick = () => { clearTimeout(timer); if (!paused && visible) timer = setTimeout(() => show((step + 1) % steps().length), 4200); };
  const build = () => {
    track.innerHTML = steps().map((s, i) => `<li><button type="button" class="sig-node" data-sig-step="${i}" aria-label="Step ${i + 1}: ${esc(s.t)}"><span class="dot">${i + 1}</span><b>${esc(s.t)}</b><small>${esc(SIGNAL_WHO[s.who])}</small></button></li>`).join("") + `<li class="sig-line" aria-hidden="true"><i></i><span class="pulse"></span></li>`;
    $$("[data-sig-step]", track).forEach((b) => b.addEventListener("click", () => { setPaused(true); show(Number(b.dataset.sigStep)); }));
  };
  const show = (n) => {
    step = n; const s = steps()[n]; const last = steps().length - 1;
    $$("[data-sig-step]", track).forEach((b, k) => { b.classList.toggle("done", k < n); b.toggleAttribute("aria-current", k === n); });
    track.style.setProperty("--p", String(n / last));
    const arg = ["job", "ticket"].includes(s.mock) ? biz().job : biz().biz;
    stage.innerHTML = `<div class="sig-copy fade-swap"><span class="who who-${s.who}">${esc(SIGNAL_WHO[s.who])}</span><p class="label">Step ${n + 1} of ${last + 1} · ${esc(SIGNALS[si].title)}</p><h3 class="h-s">${esc(s.t)}</h3><p>${fill(s.d)}</p><div class="sig-nav"><button type="button" class="round-btn" data-sig-prev aria-label="Previous step">${icon("back")}</button><button type="button" class="round-btn" data-sig-next aria-label="Next step">${icon("arrow")}</button></div></div><div class="sig-media sig-ph fade-swap"><span class="ph-bg" aria-hidden="true">${photo(SIGNAL_PHOTO[SIGNALS[si].key] || "austin-night", { sizes: "(max-width: 860px) 100vw, 50vw", decor: true })}</span><span class="dotgrid"></span>${mockAny(s.mock, arg)}</div>`;
    $("[data-sig-prev]", stage).addEventListener("click", () => { setPaused(true); show((step - 1 + steps().length) % steps().length); });
    $("[data-sig-next]", stage).addEventListener("click", () => { setPaused(true); show((step + 1) % steps().length); });
    tick();
  };
  const setPaused = (p) => { paused = p; pauseBtn.innerHTML = `${icon(p ? "play" : "pause")}<span>${p ? "Play" : "Pause"}</span>`; pauseBtn.setAttribute("aria-label", p ? "Play the steps automatically" : "Pause the automatic steps"); tick(); };
  const setStory = (n) => { si = n; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === n)); t.tabIndex = k === n ? 0 : -1; }); build(); show(0); };
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => setStory(k));
    t.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; const n = (k + d + tabs.length) % tabs.length; setStory(n); tabs[n].focus(); });
  });
  pick.addEventListener("change", () => { bi = Number(pick.value); show(step); });
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; tick(); }, { threshold: 0.35 });
  io.observe(box);
  setPaused(paused); setStory(0);
  return () => { clearTimeout(timer); io.disconnect(); };
}

// ---------------------------------------------------------------- v20: live work, deeper product pages, drifting work strip, call-capture sample
// One live example: a phone line you can call, or a live site in a browser frame.
function liveCard(x) {
  const w = WRK[x.work]; const perm = w?.permission || "";
  const head = `<div class="lv-tags">${statusTag(x.status)}${perm ? `<span class="lv-perm">${esc(perm)}</span>` : ""}</div>`;
  if (x.kind === "call") {
    return `<article class="lv lv-call rv"><div class="lv-bg" aria-hidden="true">${photo(x.photo, { sizes: "(max-width: 860px) 100vw, 34vw", decor: true })}</div>
      <div class="lv-phone" aria-hidden="true"><span class="lv-ring"></span><span class="lv-ring"></span>${icon("phone")}</div>
      ${head}<h3>${esc(x.title)}</h3><p class="lv-client">${esc(x.client)}</p><p>${esc(x.body)}</p>
      <p class="lv-num"><small>Live line</small>${esc(LIVE_LINE.show)}</p>
      <div class="row">${btn("Call and test it yourself", `tel:${LIVE_LINE.tel}`, { v: "neon" })}${btn("Hear a sample instead", null, { v: "ghost", tile: false, attrs: "data-open-call" })}</div>
      <p class="lv-note">${icon("shield")}<span>${esc(x.note)}</span></p></article>`;
  }
  return `<article class="lv lv-site rv"><a class="lv-frame" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(x.host)} in a new tab">
      <span class="lv-bar" aria-hidden="true"><i></i><i></i><i></i><span class="lv-url">${icon("shield")}${esc(x.host)}</span>${icon("external")}</span>
      <span class="lv-shot">${photo(x.shot, { sizes: "(max-width: 860px) 100vw, 34vw" })}</span>
      <span class="lv-mobile" aria-hidden="true"><img src="/img/${esc(x.shot)}-m-800.webp" srcset="/img/${esc(x.shot)}-m-400.webp 400w, /img/${esc(x.shot)}-m-800.webp 800w" sizes="130px" alt="" loading="lazy" decoding="async"></span></a>
    ${head}<h3>${esc(x.title)}</h3><p class="lv-client">${esc(x.client)}</p><p>${esc(x.body)}</p>
    <div class="row">${btn(x.open || "Open the live site", x.url, { v: "ink", attrs: EXT })}${btn("Read the case", `#/work/${x.work}`, { v: "soft" })}</div>
    <p class="lv-note">${icon("external")}<span>${esc(x.note)}</span></p></article>`;
}
function liveSection(list, { title = "Real work you can try right now", lead = "", pill = "Live today", tone = "" } = {}) {
  return `<section class="sec lv-sec ${tone}" aria-labelledby="lv-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">${esc(pill)}</span><h2 class="d-m" id="lv-h">${title}</h2></div>${lead ? `<p class="lead">${esc(lead)}</p>` : ""}</div>
    <div class="lv-grid lv-n${list.length}">${list.map(liveCard).join("")}</div>
    <p class="fine" style="margin-top:14px">Real client work, live today. Open it and look around.</p>
  </div></section>`;
}

// Deeper product pages: what you get, the lines it won't cross, live work and (for call capture) a sample report to play with.
function productDeep(p) {
  const d = PRODUCT_DEEP[p.slug]; if (!d) return "";
  const live = d.live == null ? [] : p.slug === "website-builder" ? LIVE_WORK.filter((x) => x.kind === "site") : [LIVE_WORK[d.live]];
  return `<section class="sec pd-sec" aria-labelledby="pd-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">What you get</span><h2 class="d-m" id="pd-h">${esc(d.title)}</h2></div><p class="lead">${esc(d.lead)}</p></div>
    <div class="pd-grid">${d.gets.map(([ic, t, b], i) => `<article class="pd-card rv"><div class="pd-top"><span class="ic">${icon(ic)}</span><small>${pad2(i + 1)}</small></div><h3>${esc(t)}</h3><p>${esc(b)}</p></article>`).join("")}</div>
    <div class="pd-wont rv"><p class="label">Lines it won't cross</p><ul>${d.wont.map((w) => `<li>${icon("x")}<span>${esc(w)}</span></li>`).join("")}</ul></div>
  </div></section>
  ${live.length ? liveSection(live, { title: live.length > 1 ? `Websites you can <span class="hl">open right now</span>` : `Call the line <span class="hl">we run today</span>`, lead: live.length > 1 ? "Three live sites we built or brought back. Open them on your phone: that's where most visitors start." : "Call it and test it yourself. It answers a real business's phone, in that business's name.", pill: "Try the real thing", tone: "p-mist panel" }) : ""}
  ${d.demo ? callCaptureDemo() : ""}`;
}

function callCaptureDemo() {
  return `<section class="sec panel p-mist cc-sec" aria-labelledby="cc-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Interactive example</span><h2 class="d-m" id="cc-h">Tap a source. <span class="hl">See what it brought in.</span></h2></div><p class="lead">A sample week for an example plumbing company. Tap a bar or a source to filter the calls, the way you would on your own report.</p></div>
    <div class="cc rv" data-cc>
      <div class="cc-src" role="group" aria-label="Filter calls by source"><button type="button" data-cc-src="-1" aria-pressed="true">All sources</button>${CALL_SAMPLE.sources.map(([n, ic], i) => `<button type="button" data-cc-src="${i}" aria-pressed="false">${icon(ic)}${esc(n)}</button>`).join("")}</div>
      <div class="cc-body">
        <div class="cc-chart"><p class="label">Calls this week, by source</p><div class="cc-bars" data-cc-bars></div><p class="cc-key"><span><i></i>Calls</span><span><i class="j"></i>Became a job</span></p></div>
        <div class="cc-log"><table><caption class="sr">Sample calls this week</caption><thead><tr><th scope="col">When</th><th scope="col">Source</th><th scope="col">Picked up?</th><th scope="col">What they needed</th><th scope="col">Outcome</th></tr></thead><tbody data-cc-rows></tbody></table></div>
      </div>
      <p class="fine" style="margin:0">Sample data for an example business, not a real client. A person on the team marks each outcome.</p>
    </div></div></section>`;
}
function wireCallCapture(root) {
  const box = $("[data-cc]", root); if (!box) return null;
  const S = CALL_SAMPLE.sources; const C = CALL_SAMPLE.calls;
  const draw = (f) => {
    $$(".cc-src [data-cc-src]", box).forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.ccSrc) === f)));
    $("[data-cc-rows]", box).innerHTML = C.filter((c) => f < 0 || c[1] === f).map(([when, s, pick, what, out]) => `<tr><td>${esc(when)}</td><td>${esc(S[s][0])}</td><td><span class="cc-pick ${pick === "answered" ? "ok" : "miss"}">${pick === "answered" ? "Answered" : "Missed"}</span></td><td>${esc(what)}</td><td>${esc(out)}</td></tr>`).join("");
    const per = S.map((_, i) => C.filter((c) => c[1] === i)); const max = Math.max(...per.map((x) => x.length));
    $("[data-cc-bars]", box).innerHTML = per.map((x, i) => { const jobs = x.filter((c) => c[4] === "Job").length; return `<button type="button" class="cc-bar${f === i ? " on" : ""}${f >= 0 && f !== i ? " cc-dim" : ""}" data-cc-bar="${i}" aria-pressed="${f === i}" aria-label="${esc(S[i][0])}: ${x.length} calls, ${jobs} became jobs"><b>${x.length}</b><span class="cc-col" style="--h:${(x.length / max).toFixed(3)}"><i style="--j:${(jobs / Math.max(1, x.length)).toFixed(3)}"></i></span><small>${esc(S[i][0])}</small></button>`; }).join("");
    $$("[data-cc-bar]", box).forEach((b) => b.addEventListener("click", () => { const i = Number(b.dataset.ccBar); draw(f === i ? -1 : i); }));
  };
  $$(".cc-src [data-cc-src]", box).forEach((b) => b.addEventListener("click", () => draw(Number(b.dataset.ccSrc))));
  draw(-1);
  return null;
}

// The home work strip drifts like a slideshow. It pauses on hover, focus or touch, loops seamlessly, stops offscreen,
// and stays still for reduced motion until someone presses play. Copies added for the loop are hidden from assistive tech.
function wireDrift(root) {
  const strip = $("[data-drift]", root); if (!strip) return null;
  const btnP = $("[data-drift-pause]", root); const scope = strip.closest("section") || root;
  const originals = [...strip.children];
  let paused = motionOff(); let hold = 0; let onScreen = false; let raf = 0; let last = 0; let pos = 0; let holdT = null;
  const SPEED = 36; // px per second: slow enough to read a card while it moves
  const addClones = () => {
    if (strip.querySelector("[data-clone]")) return;
    originals.forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; k.dataset.clone = ""; strip.append(k); });
  };
  const period = () => { const k = strip.querySelector("[data-clone]"); return k ? k.offsetLeft - originals[0].offsetLeft : 0; };
  const running = () => !paused && !hold && onScreen && !document.hidden;
  const frame = (t) => {
    raf = 0;
    if (!running()) { last = 0; return; }
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    if (Math.abs(strip.scrollLeft - pos) > 3) pos = strip.scrollLeft; // someone scrolled by hand: carry on from there
    pos += (SPEED * dt) / 1000;
    const p = period(); if (p > 0 && pos >= p) pos -= p;
    strip.scrollLeft = pos;
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (running() && !raf) { last = 0; pos = strip.scrollLeft; raf = requestAnimationFrame(frame); } };
  const holdFor = (ms) => { hold++; clearTimeout(holdT); holdT = setTimeout(() => { hold = 0; kick(); }, ms); };
  const set = (p) => {
    paused = p; strip.classList.toggle("drift", !p);
    if (!p) addClones();
    if (btnP) { btnP.innerHTML = `${icon(p ? "play" : "pause")}<span>${p ? "Play" : "Pause"}</span>`; btnP.setAttribute("aria-label", p ? "Start the moving work strip" : "Pause the moving work strip"); }
    kick();
  };
  const enter = () => { hold++; clearTimeout(holdT); };
  const leave = () => holdFor(900);
  strip.addEventListener("pointerenter", enter); strip.addEventListener("pointerleave", leave);
  strip.addEventListener("focusin", enter); strip.addEventListener("focusout", (e) => { if (!strip.contains(e.relatedTarget)) leave(); });
  strip.addEventListener("pointerdown", () => holdFor(5000)); strip.addEventListener("wheel", () => holdFor(2500), { passive: true });
  $$("[data-strip-prev], [data-strip-next]", scope).forEach((b) => b.addEventListener("click", () => holdFor(3500), true));
  btnP?.addEventListener("click", () => set(!paused));
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; kick(); }) : null;
  if (io) io.observe(strip); else onScreen = true;
  const onVis = () => kick(); document.addEventListener("visibilitychange", onVis);
  set(paused);
  return () => { cancelAnimationFrame(raf); clearTimeout(holdT); io?.disconnect(); document.removeEventListener("visibilitychange", onVis); };
}

// Home: the real work, one tap each. The phone line first, then every live or concept site.
function tryRow() {
  const sites = LIVE_WORK.filter((x) => x.kind === "site");
  return `<div class="wrap try-row rv" aria-labelledby="try-h"><p class="label" id="try-h">Try it yourself</p><div class="try-chips">
    <a class="try-chip try-call" href="tel:${esc(LIVE_LINE.tel)}"><span class="ic">${icon("phone")}</span><span><small>Call and test it yourself · AI line</small><b>${esc(LIVE_LINE.show)}</b></span></a>
    ${sites.map((x) => `<a class="try-chip" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon("globe")}</span><span><small>${esc(x.status)} website</small><b>${esc(x.host)}</b></span><span class="go" aria-hidden="true">${icon("external")}</span></a>`).join("")}
  </div></div>`;
}

// "Who we help" ends on a call-to-action tile sized to fill the last row at every column count.
function indMoreTile() {
  const n = INDUSTRIES.length; const span = (c) => (c - (n % c)) % c || c;
  return `<a class="icard icard-more rv" href="#/start" style="--s4:${span(4)};--s3:${span(3)};--s2:${span(2)}"><span class="im-glow" aria-hidden="true"></span><span class="pill" style="align-self:flex-start">Don't see your trade?</span><span class="im-copy"><b>If your phone rings and your name matters, we can help.</b><small>Tell us what you do. We'll show you what we'd build first.</small></span><span class="im-cta">Build my plan<span class="chip-a">${icon("arrow")}</span></span><span class="im-icons" aria-hidden="true">${INDUSTRIES.map((i, k) => `<i style="--k:${k}">${icon(i.icon)}</i>`).join("")}</span></a>`;
}

// ---------------------------------------------------------------- pages
const PAGES = {};

PAGES.home = () => ({
  title: `${BRAND.name}: ${BRAND.line}`, dark: true,
  html: `
  <section class="panel hero" aria-labelledby="hero-h">
    <canvas class="hero-fx" data-hero-fx aria-hidden="true"></canvas>
    <div class="tubes" aria-hidden="true"><span class="tube flicker"></span><span class="tube"></span><span class="tube"></span><span class="tube flicker"></span><span class="orb" style="left:24%;top:30%"></span><span class="orb" style="right:22%;top:62%"></span></div>
    <div class="wrap">
      <a class="now-chip" href="#/nine-pm" data-now><span class="now-dot" aria-hidden="true"></span>${austinNowHtml()}<span class="now-go" aria-hidden="true">${icon("arrow")}</span></a>
      <h1 class="d-xl" id="hero-h">Real humans. Smart AI.<br><span class="neon-word">${igniteText("Your business, lit up.")}</span></h1>
      <p class="lead">Marketing, press, search, websites and AI, from one Austin crew. We sit with you, build it in front of you, and we're still here a year later.</p>
      <div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("See it work", "#/see-it-work", { v: "ghost", size: "l", tile: false })}</div>
      <ul class="hero-pillars" aria-label="What we do">${PILLARS.map((p) => `<li><a href="#/products/${p.slug}"><span class="ic">${icon(p.icon)}</span><span><small>${esc(p.verb)}</small>${esc(p.name)}</span></a></li>`).join("")}</ul>
    </div>
  </section>
  <div class="device-wrap" data-rise><div class="device"><div class="dev-grid">
    <div class="dev-tile dev-a">${photo("laptop-website", { sizes: "300px", decor: true })}<a class="glass-label" href="#/work">See what we've built</a></div>
    <div class="dev-tile dev-b"><small>Front Desk</small>${icon("phone", "phone-ic")}<button type="button" class="big-play" data-open-call aria-label="Play a sample after-hours call">${icon("play")}</button></div>
    <div class="dev-tile dev-c"><b>AI</b><small>that says it's AI</small></div>
    <div class="dev-tile dev-d">${photo("musician-stage", { sizes: "300px", decor: true })}</div>
    <div class="dev-tile dev-e">${photo("owner-store", { sizes: "300px", decor: true })}</div>
    <div class="dev-tile dev-f"><span class="word-lit" aria-label="Neighbors">${[..."Neighbors"].map((c, i) => `<span class="${[1, 4, 7].includes(i) ? "on" : ""}">${c}</span>`).join("")}</span></div>
    <div class="dev-tile dev-g">${photo("plumber-under-sink", { sizes: "300px", decor: true })}</div>
  </div></div></div>

  <section class="marquee-sec"><div class="wrap"><p class="label">Built for the people who keep Austin running</p></div>
    <div class="marquee" aria-label="Who we help"><div class="marquee-track">${[...INDUSTRIES, ...INDUSTRIES].map((i, k) => `<a class="mq" href="#/industries/${i.slug}"${k >= INDUSTRIES.length ? ' tabindex="-1" aria-hidden="true"' : ""}><span class="ic">${icon(i.icon)}</span>${esc(i.name)}</a>`).join("")}</div></div>
  </section>

  <section class="sec" aria-labelledby="work-h" style="padding-top:clamp(40px,5vw,80px)">
    <div class="wrap head center rv"><span class="pill">Real work, honestly labelled</span><h2 class="d-m" id="work-h">Work we've built for people we know</h2><p class="lead">Live websites, a live AI phone line, and work in progress. Hover to pause, or open any card for the whole story.</p>${btn("All our work", "#/work", { v: "ink" })}</div>
    <div class="strip" data-strip data-drift style="margin-top:clamp(28px,4vw,48px)">${WORK.map((w) => workCard(w)).join("")}</div>
    <div class="strip-nav"><button type="button" class="round-btn" data-strip-prev aria-label="Previous">${icon("back")}</button><button type="button" class="pause-chip" data-drift-pause>${icon("pause")}<span>Pause</span></button><button type="button" class="round-btn" data-strip-next aria-label="Next">${icon("arrow")}</button></div>
    ${tryRow()}
    <div class="wrap">${workDisclaimer}</div>
  </section>

  ${pathwaysBlock()}

  ${litSignBlock()}

  ${nightStory()}

  ${problemBlock()}


  ${signalBlock()}

  <section class="sec p-grain panel" aria-labelledby="out-h"><div class="wrap">
    <div class="head center rv"><span class="pill">Four steps</span><h2 class="d-m" id="out-h">From a customer's question <span class="hl">to a booked job</span></h2><p class="lead">Someone needs help. They find you, they reach you, they book you, and then they tell their friends. We set up each of those four steps with you. People make the calls; AI does the busywork.</p></div>
    <div class="dots" data-x-dots>${OUTCOMES.map((o, i) => `<button type="button" aria-label="${esc(o.label)}" aria-current="${i === 0}"></button>`).join("")}</div>
    <div class="xcards" data-xcards>${OUTCOMES.map((o, i) => `<div class="xcard${i === 0 ? " on" : ""}" data-x="${i}">
      <button type="button" class="xc-tab" data-x-open="${i}" aria-label="Show ${esc(o.label)}"${i === 0 ? " inert" : ""}><span class="xc-n">${pad2(i + 1)}</span><b>${esc(o.label)}</b><span class="ic">${icon(o.icon)}</span></button>
      <div class="xc-body"${i === 0 ? "" : " inert"}><div class="xc-copy"><span class="pill" style="align-self:flex-start">Step ${i + 1} of ${OUTCOMES.length} · ${esc(o.label)}</span><h3 class="h-s">${esc(o.title)}</h3><p style="margin:0;color:var(--mute)">${esc(o.body)}</p>${btn(o.cta[0], o.cta[1], { v: "ink" })}</div>
      <div class="xc-media xc-ph"><span class="ph-bg" aria-hidden="true">${photo(OUTCOME_PHOTO[o.key] || "austin-night", { sizes: "(max-width: 860px) 100vw, 50vw", decor: true })}</span><span class="dotgrid"></span>${o.mock === "call" ? mocks.rec() : mockFor(o.mock)}</div></div></div>`).join("")}</div>
    <div class="row center" style="margin-top:16px"><button type="button" class="pause-chip" data-x-pause>${icon("pause")}<span>Pause</span></button></div>
  </div></section>

  ${credoBand()}

  <section class="sec" aria-labelledby="svc-h"><div class="wrap">
    <div class="head center rv"><span class="pill">Five kinds of work. One crew.</span><h2 class="d-m" id="svc-h">Get noticed. Get found. Get chosen. <span class="hl">Follow through.</span></h2><p class="lead">Software gives you a login. We give you people who build it with you, and AI only where it does the heavy lifting.</p></div>
    <div class="ptabs" role="tablist" aria-label="What we do" data-ptabs>${PILLARS.map((p, i) => `<button type="button" class="ptab" role="tab" id="pt-${p.slug}" aria-selected="${i === 0}" aria-controls="tpanel" data-tab="${i}">${icon(p.icon)}${esc(p.name)}</button>`).join("")}</div>
    <div class="tpanel rv" id="tpanel" role="tabpanel" aria-labelledby="pt-${PILLARS[0].slug}" data-tpanel><span class="dotgrid"></span></div>
    <div class="row center" style="margin-top:14px"><button type="button" class="pause-chip" data-t-pause>${icon("pause")}<span>Pause</span></button>${btn(`See all ${PRODUCTS.length} things we build`, "#/services", { v: "ink", size: "s" })}</div>
  </div></section>

  ${crewBlock()}



  <section class="sec p-mist panel" aria-labelledby="ind-h"><div class="wrap">
    <div class="head-split rv"><h2 class="d-m" id="ind-h">Who we help</h2><p class="lead">Trades, shops, venues and artists. If your phone rings and your name matters, we can help. (Our AI phone line isn't offered to medical or dental offices.)</p></div>
    <div class="ind-grid">${INDUSTRIES.map((i) => `<a class="icard rv" href="#/industries/${i.slug}">${photo(i.photo, { sizes: "(max-width: 640px) 50vw, 25vw", decor: true })}<span class="go" aria-hidden="true">${icon("arrow")}</span><b>${esc(i.name)}</b><small>${esc(i.line)}</small></a>`).join("")}${indMoreTile()}</div>
  </div></section>

  ${scorecardTeaser()}

  ${peopleBand()}

  <section class="sec panel p-ink promise" aria-labelledby="pr-h"><div class="wrap">
    <span class="pill">What you can hold us to</span>
    <h2 class="d-m" id="pr-h" style="margin-top:18px;color:#fff">Our promises, in plain words</h2>
    <div class="caps">${PROMISES.map(([t, d]) => `<div class="cap rv"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div>
    <p class="fine" style="margin-top:28px">We put these in writing before any work starts.</p><div class="row" style="margin-top:18px">${btn("Read the trust center", "#/trust", { v: "neon" })}${btn("See your first year with us", "#/journey", { v: "ghost", tile: false })}</div>
  </div></section>

  ${faqBlock(HOME_FAQ)}
  ${ctaBlock()}`,
  mount: (root) => {
    const stops = [heroField($("[data-hero-fx]", root), { motionOff }), deviceRise($("[data-rise]", root), { motionOff }), wireAustinNow(root),
      letterGlow($("#hero-h", root), { motionOff }), wireNight(root),
      wireStrip(root), wireDrift(root), wireSignal(root), wireXcards(root), wireTabs(root), wireLitSign(root), wireCredoBand(root), wireCrew(root)];
    return () => stops.forEach((s) => s?.());
  },
});

PAGES.services = (parts) => {
  if (parts[1]) return SVC[parts[1]] ? servicePage(SVC[parts[1]], parts[2]) : PAGES["404"]();
  return servicesHub(null);
};
const svcChip = (s) => `<a class="svc-chip rv" href="#/services/${s.slug}"><span class="ic">${icon(s.icon)}</span>${statusTag(s.status)}<b>${esc(s.name)}</b><small>${esc(s.menu)}</small><span class="link-arrow">Explore<span class="chip-a">${icon("arrow")}</span></span></a>`;

// The services hub doubles as the product catalog: five pillars, each with its services and every product's sample screen.
const PILLAR_PHOTO = { story: "press-desk", visibility: "maps-street", web: "web-devices", ai: "voice-headset", systems: "ops-dashboard" };
function servicesHub(anchorPillar) {
  return {
    title: "Services", anchor: anchorPillar ? `p-${anchorPillar}` : null, mount: (root) => wireCrew(root),
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Five kinds of work. <span class="hl">One crew.</span></h1><p class="lead">Story and press, search and growth, websites, AI agents and follow-through: ${PRODUCTS.length} things we build, across ${SERVICES.length} services. Start with one problem, add the rest when it's working. Every piece is built with you and looked after once it's live.</p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("See it work", "#/see-it-work", { v: "ink", size: "l" })}</div>
      <nav class="pil-index" aria-label="Jump to a kind of work">${PILLARS.map((p, i) => `<a href="#/products/${p.slug}"><span class="n">0${i + 1}</span><span class="ic">${icon(p.icon)}</span><span><small>${esc(p.verb)}</small><b>${esc(p.name)}</b></span><span class="ct">${productsOf(p.slug).length}</span></a>`).join("")}</nav></div></section>
    ${pathwaysBlock({ title: `Start with your problem. <span class="hl">Browse the rest after.</span>`, lead: `Three ways in, each with real work to open. All ${PRODUCTS.length} things we build are below, by kind of work.`, tone: " panel p-mist" })}
    ${crewBlock()}
    ${PILLARS.map((pl, i) => `<section class="sec pil${i % 2 ? " panel p-mist" : ""}" id="p-${pl.slug}" aria-labelledby="ph-${pl.slug}"><div class="wrap">
      <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">0${i + 1} · ${esc(pl.verb)}</span><h2 class="d-m" id="ph-${pl.slug}">${esc(pl.name)}</h2></div><p class="lead">${esc(pl.problem)}</p></div>
      <figure class="pil-ph rv">${photo(PILLAR_PHOTO[pl.slug] || "web-devices", { sizes: "100vw", decor: true })}<figcaption><span class="ic">${icon(pl.icon)}</span>${esc(pl.build || pl.name)}</figcaption></figure>
      <div class="pil-grid">
        <aside class="pil-card rv">${pillarFacts(pl)}<p class="label" style="margin-top:6px">Services</p><div class="pil-svcs">${pl.services.map((k) => `<a href="#/services/${k}"><span class="ic">${icon(SVC[k].icon)}</span>${esc(SVC[k].name)}${icon("arrow")}</a>`).join("")}</div></aside>
        <div class="ptiles">${productsOf(pl.slug).map((p) => productTile(p)).join("")}</div>
      </div>
    </div></section>`).join("")}
    <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Or browse by service</span><h2 class="d-m" style="color:#fff">${SERVICES.length} services, built with you</h2></div><div class="svc-chips">${SERVICES.map(svcChip).join("")}</div></div></section>
    <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">How every project runs</span><h2 class="d-m">Built with you, not just for you</h2></div>${stepsBlock()}</div></section>
    ${ctaBlock()}`,
  };
}

PAGES.products = (parts) => {
  if (!parts[1]) return servicesHub(null);
  if (PIL[parts[1]]) return servicesHub(parts[1]);
  return PRD[parts[1]] ? productPage(PRD[parts[1]]) : PAGES["404"]();
};

function productPage(p) {
  const pl = PIL[p.pillar]; const s = SVC[p.service]; const proof = p.proof && WRK[p.proof];
  const more = productsOf(p.pillar).filter((x) => x !== p);
  return {
    title: p.name,
    html: `<section class="panel p-grain page-hero ph-hero"><div class="wrap ph-split"><div class="ph-copy"><a class="crumb" href="#/products/${pl.slug}">${icon("back")}${esc(pl.name)}</a><div class="row"><span class="tag">${icon(pl.icon)} ${esc(pl.verb)}</span>${proof ? statusTag(proof.status) : ""}</div><h1 class="d-xl">${esc(p.name)}</h1><hr class="rule"><p class="lead" style="font-size:clamp(1.2rem,1.6vw,1.5rem);color:var(--ink)">${esc(p.line)}</p><p class="prob">${icon("x")}<span><b>The problem:</b> ${esc(p.problem)}</span></p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${tryButton(p)}${btn("Ask our AI about this", null, { v: "ink", size: "l", attrs: "data-open-chat" })}</div></div><div class="show-panel sp-photo ph-show" ${mockLabel(p.mock)}>${PRODUCT_PHOTO[p.slug] ? `<span class="ph-bg" aria-hidden="true">${photo(PRODUCT_PHOTO[p.slug], { sizes: "100vw", decor: true })}</span>` : ""}<span class="dotgrid"></span>${mockAny(p.mock)}<span class="sp-cap" aria-hidden="true">${icon("play")}Sample screen · ${esc(p.name)}</span></div></div></section>
    <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">How it works</span><h2 class="d-m">Three steps, in plain words</h2></div>
      <div class="steps steps-3">${(PRODUCT_DEEP[p.slug]?.steps || p.how.map((t) => [t, ""])).map(([t, dd], i) => `<div class="step step-big rv"><span class="n">0${i + 1}</span><h3>${esc(t)}</h3>${dd ? `<p>${esc(dd)}</p>` : ""}</div>`).join("")}</div></div></section>
    <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Who does what</span><h2 class="d-m" style="color:#fff">People decide. AI helps.</h2></div>
      <div class="wdw">
        <div class="step rv"><span class="n">${icon("users")} People</span><p>${esc(p.people)}</p></div>
        <div class="step rv"><span class="n">${icon("spark")} AI</span><p>${esc(p.ai)}</p></div>
        <div class="step rv"><span class="n">${icon("check")} First thing you get</span><p>${esc(p.output)}</p></div>
      </div>
      <div class="rule-bar rv">${icon("shield")}<span><b>The rule it follows</b>${esc(p.rule)}</span></div></div></section>
    ${productDeep(p)}
    ${PRODUCT_EXTRA[p.slug]?.() || ""}
    ${needsBlock(p)}
    ${pullQuote(PILLAR_CREDO[pl.slug] ?? 0)}
    <section class="sec"><div class="wrap pp-links">
      <div class="rv"><p class="label">Part of</p><a class="svc-chip" href="#/services/${s.slug}${p.feature ? "/" + p.feature : ""}"><span class="ic">${icon(s.icon)}</span><b>${esc(s.name)}</b><small>${esc(s.menu)}</small><span class="link-arrow">See the service<span class="chip-a">${icon("arrow")}</span></span></a></div>
      ${proof ? `<div class="rv"><p class="label">${proof.status === "Concept" ? "A concept we've made" : "Where we've built it"}</p>${workCard(proof, "(max-width: 860px) 100vw, 40vw")}</div>` : `<div class="rv"><p class="label">Try something like it</p><div class="svc-chip"><span class="ic">${icon("play")}</span><b>See it work</b><small>Interactive examples of our work, with sample data.</small>${btn("Open the lab", "#/see-it-work", { v: "ink", size: "s" })}</div></div>`}
    </div></section>
    ${fitBlock(p)}
    <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">${esc(pl.verb)}</span><h2 class="d-m">More in ${esc(pl.name)}</h2></div><div class="ptiles ptiles-wide">${more.map((x) => productTile(x)).join("")}</div></div></section>
    ${faqBlock(PRODUCT_MORE[p.slug]?.faq || PILLAR_DEPTH[pl.slug]?.faq || [], { title: `${p.name}: questions owners ask`, photoName: FAQ_PHOTO[pl.slug] })}
    ${ctaBlock()}`,
    mount: (root) => wireCallCapture(root),
  };
}

// What a visitor can try on this site for each service: demos, free tools and live work. [icon, title, line, href, attrs]
const SERVICE_TRY = {
  websites: [["globe", "Open the live sites", "Three sites we built or brought back", "#/see-it-work"], ["bulb", "Your business, lit up", "Your name in lights in thirty seconds", "#/tools/lit-up"], ["check", "Agency scorecard", "Twelve questions to ask any web shop", "#/tools/agency-scorecard"]],
  "ai-agents": [["chat", "Chat with our AI", "It says it's an AI and never quotes a price", null, "data-open-chat"], ["star", "Review reply drafter", "Paste a review, get a draft you post", "#/tools/review-reply"], ["spark", "Blog idea maker", "Post ideas from real customer questions", "#/tools/blog-ideas"]],
  "get-found": [["store", "Google profile checkup", "Ten checks, no sign-up", "#/tools/profile-checkup"], ["star", "Review quote card", "Turn a real review into a card", "#/tools/quote-card"], ["layers", "The profile guide", "One afternoon, one profile, done right", "#/guides/google-profile-afternoon"]],
  "front-desk": [["phone", "Hear a sample call", "A scripted after-hours call", null, 'data-open-call="plumbing"'], ["shield", "The call lab", "Ten hard moments, handled in the open", "#/nine-pm/lab"], ["calendar", "Austin at 9 p.m.", "One call, from 9:04 p.m. to the morning", "#/nine-pm"]],
  spotlight: [["mic", "Press story finder", "Three angles from what's true and new", "#/tools/story-finder"], ["layers", "PR campaign room", "Facts, angles, a kit and a pitch draft", "#/tools/press-room"], ["chat", "The pitch guide", "How to pitch a story editors can use", "#/guides/pitch-local-news"]],
  "content-video": [["play", "The commercial we're making", "A 30-second spot, labelled honestly", "#/work/fridge-commercial"], ["star", "Review quote card", "A post-ready card from a real review", "#/tools/quote-card"], ["bulb", "Your business, lit up", "Taglines and a sign in thirty seconds", "#/tools/lit-up"]],
  systems: [["chart", "Which sign made the phone ring?", "Filter a sample week of calls", "#/products/call-capture"], ["search", "Lead-leak check", "Eight questions, where leads slip away", "#/tools/lead-leak-check"], ["phone", "Missed-call math", "Your numbers, your estimate", "#/tools/missed-call-math"]],
  care: [["search", "Lead-leak check", "What a monthly check looks for", "#/tools/lead-leak-check"], ["globe", "A site we brought back", "A tax office site, back online", "#/work/tax-office-rescue"], ["check", "Agency scorecard", "Questions to ask about care after launch", "#/tools/agency-scorecard"]],
};
function servicePage(s, anchor) {
  const related = WORK.filter((w) => w.tags.includes(s.slug));
  const media = [...(SERVICE_MEDIA[s.slug] || []), "plumber-water-heater", "electrician-panel", "salon-stylist", "roofer-drill", "musician-stage", "hvac-thermostat"];
  return {
    title: s.name, anchor: anchor ? `f-${anchor}` : null,
    html: `<section class="panel p-grain page-hero ph-hero"><div class="wrap ph-split"><div class="ph-copy"><a class="crumb" href="#/services">${icon("back")}All services</a><div class="row">${statusTag(s.status)}</div><h1 class="d-xl">${h1Lines(s.h1)}</h1><hr class="rule"><p class="lead">${esc(s.lead)}</p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("Ask our AI about " + s.name, null, { v: "ink", size: "l", attrs: "data-open-chat" })}</div></div><div class="show-panel ph-show" ${mockLabel(s.mock)}><span class="dotgrid"></span>${s.mock === "call" ? mocks.call() : mockFor(s.mock)}</div></div></section>
    <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">What's included</span><h2 class="d-m">Everything in ${esc(s.name)}</h2></div>
      <div class="splits">${s.features.map((f, i) => `<div class="split${i % 2 ? " flip" : ""} rv" id="f-${f.id}"><div><span class="kick"><span class="ic">${icon(s.icon)}</span>0${i + 1}</span><h2 class="h-s">${esc(f.title)}</h2><p class="lead">${esc(f.body)}</p></div>
        <div class="split-media">${photo(media[i % media.length], { sizes: "(max-width: 860px) 100vw, 50vw", decor: true })}<div class="glass-card" style="color:#fff;width:min(360px,100%)"><p class="label" style="color:var(--on-ink-mute)">${esc(f.title)}</p><ul class="ticks" style="margin:0">${f.bullets.map((b) => `<li>${icon("check")}<span>${esc(b)}</span></li>`).join("")}</ul></div></div></div>`).join("")}</div></div></section>
    ${PRODUCTS.some((p) => p.service === s.slug) ? `<section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">See each one</span><h2 class="d-m" style="color:#fff">${esc(s.name)}, <span class="neon-word">on screen</span></h2></div><div class="ptiles ptiles-wide">${PRODUCTS.filter((p) => p.service === s.slug).map((p) => productTile(p)).join("")}</div></div></section>` : ""}
    <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">How we build it with you</span><h2 class="d-m">You're in the room for every step</h2></div>${stepsBlock()}</div></section>
    ${SERVICE_TRY[s.slug] ? `<section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Try it now</span><h2 class="d-m" style="color:#fff">See ${esc(s.name)} <span class="neon-word">before you buy</span></h2></div>
      <div class="cx-tiles">${SERVICE_TRY[s.slug].map(([ic, t, dd, h, at]) => h ? `<a class="cx-tile rv" href="${h}"><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small></a>` : `<button type="button" class="cx-tile rv" ${at}><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small></button>`).join("")}</div></div></section>` : ""}
    ${related.length ? `<section class="sec"><div class="wrap head center rv"><h2 class="d-m">${esc(s.name)}: <span class="hl">work so far</span></h2></div><div class="strip" data-strip style="margin-top:32px">${related.map((w) => workCard(w)).join("")}</div><div class="wrap">${workDisclaimer}</div></section>` : ""}
    ${faqBlock(s.faq, { title: `${s.name} FAQs` })}
    ${ctaBlock()}`,
    mount: (root) => wireStrip(root),
  };
}

PAGES.industries = (parts) => {
  if (parts[1]) return IND[parts[1]] ? industryPage(IND[parts[1]], parts[2]) : PAGES["404"]();
  return {
    title: "Who we help",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Built for the people who <span class="hl">keep Austin running</span></h1><p class="lead">Every trade has its own busy season, its own questions and its own customers. Pick yours to see what we'd build first.</p></div></section>
    <section class="sec" style="padding-top:20px"><div class="wrap"><div class="ind-grid" style="margin-top:0">${INDUSTRIES.map((i) => `<a class="icard rv" href="#/industries/${i.slug}">${photo(i.photo, { sizes: "(max-width: 640px) 50vw, 25vw", decor: true })}<span class="go" aria-hidden="true">${icon("arrow")}</span><b>${esc(i.name)}</b><small>${esc(i.line)}</small></a>`).join("")}<a class="icard icard-ask rv" href="#/start"><span class="ic">${icon("spark")}</span><b>Don't see your trade?</b><small>Tell us what you do in four taps. We'll say plainly if we can help.</small><span class="go" aria-hidden="true">${icon("arrow")}</span></a></div></div></section>
    <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Every trade, every time</span><h2 class="d-m" style="color:#fff">What every trade gets, <span class="neon-word">and what we won't do</span></h2></div>
      <div class="pv-two">
        <div class="pv-box rv"><span class="ic">${icon("check")}</span><h2 class="h-s">Every trade gets</h2>${policyList(["We start from your own calls, questions and busy season.", "Every AI we build says it's an AI.", "Drafts only: nothing goes out without your OK.", "Amy sets the price, in writing, after a first conversation.", "You own your website, domain and accounts."])}<div class="row">${btn("Hear a sample call", null, { v: "ink", attrs: "data-open-call" })}</div></div>
        <div class="pv-box pv-wont rv"><span class="ic">${icon("x")}</span><h2 class="h-s">What we won't do</h2>${policyList(["Offer our AI phone line to medical, dental or therapy offices. Websites and publicity, yes.", "Have an AI call or text anyone first.", "Promise rankings, AI answers or press coverage.", "Buy, gate or filter reviews."], "x")}</div>
      </div></div></section>
    ${ctaBlock()}`,
  };
};

function industryPage(ind, anchor) {
  tradeKey = ind.slug;
  try { return industryPageBody(ind, anchor); } finally { tradeKey = null; }
}
function industryPageBody(ind, anchor) {
  // This trade's own work first, then work for the same services.
  const mine = (w) => (WORK_TRADES[w.slug] || []).includes(ind.slug);
  const related = WORK.filter((w) => mine(w) || w.tags.some((t) => ind.services.includes(t))).sort((x, y) => mine(y) - mine(x)).slice(0, 4);
  const isArtist = ind.slug === "musicians";
  return {
    title: ind.name, dark: true, anchor: anchor || null,
    html: `<section class="panel p-photo page-hero"><div class="bg">${photo(ind.photo, { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/industries">${icon("back")}Who we help</a><span class="pill pill-glass" style="justify-self:start">${icon(ind.icon)} ${esc(ind.name)}</span><h1 class="d-xl" style="color:#fff;max-width:14ch">Websites, AI and press for <span class="neon-word">${esc(ind.hi)}</span></h1><p class="lead">${esc(ind.line)}</p><div class="row">${btn(isArtist ? "Hear a sample booking call" : "Hear a sample call", null, { v: "neon", size: "l", attrs: `data-open-call="${ind.slug}"` })}${btn("Build my plan", "#/start", { v: "ghost", size: "l", tile: false })}</div></div></section>
    <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">With us, without us</span><h2 class="d-m">What changes for ${esc(ind.hi)}</h2></div>
      <div class="wwo">${ind.pains.map(([without, withUs], i) => `<div class="wwo-card rv"><div class="with"><span class="tagline"><span>With ${esc(BRAND.short)}</span><span>0${i + 1}</span></span><b>${esc(withUs)}</b></div><div class="without"><span class="tagline"><span>Without</span></span><p>${esc(without)}</p></div></div>`).join("")}</div></div></section>
    ${pullQuote((INDUSTRIES.indexOf(ind) * 7) % CREDO.length)}
    ${seasonBlock(ind)}
    ${SOLUTIONS[ind.slug] ? `<section class="sec panel p-mist" style="scroll-margin-top:var(--nav-h)"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Solutions</span><h2 class="d-m">Built for ${esc(ind.hi)}</h2></div>${solutionGrid(ind)}</div></section>` : ""}
    <section class="sec panel p-ink"><div class="wrap callbox"><div class="rv"><span class="pill">Hear it</span><h2 class="d-m" style="margin:16px 0;color:#fff">${esc(tx().callTitle)}</h2><ul class="ticks"><li>${icon("check")}<span>It says it's an AI at the start, and that it's recorded</span></li><li>${icon("check")}<span>It takes the details and notes a good time to call back</span></li><li>${icon("check")}<span>A person from your team follows up</span></li><li>${icon("check")}<span>It never calls or texts anyone first</span></li></ul><div class="row" style="margin-top:24px">${btn("Play the sample", null, { v: "neon", attrs: `data-open-call="${ind.slug}"` })}</div><p class="fine" style="margin-top:14px">Scripted sample. Not a real call or customer.</p></div><div class="rv" style="display:grid;place-items:center">${mocks.call(isArtist ? "Booking inbox" : "Example " + ind.name.split(" ")[0] + " Co.")}</div></div></section>
    <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Where we'd start</span><h2 class="d-m">Services for ${esc(ind.hi)}</h2></div><div class="svc-chips">${ind.services.map((k) => SVC[k]).map((s) => `<a class="svc-chip rv" href="#/services/${s.slug}"><span class="ic">${icon(s.icon)}</span><b>${esc(s.name)}</b><small>${esc(s.menu)}</small></a>`).join("")}</div></div></section>
    ${related.length ? `<section class="sec panel p-ink ind-work"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Related work</span><h2 class="d-m" style="color:#fff">Work we've done, <span class="neon-word">labelled honestly</span></h2></div></div><div class="strip" data-strip style="margin-top:32px">${related.map((w) => workCard(w)).join("")}</div><div class="wrap">${workDisclaimer}</div></section>` : ""}
    ${guidesBlock(guidesFor([...(SOLUTIONS[ind.slug] || []).map(([, , prod]) => prod), ...PRODUCTS.filter((x) => ind.services.includes(x.service)).map((x) => x.slug)]).slice(0, 3), `Guides for ${ind.hi}`)}
    ${faqBlock([...(IND_FAQ[ind.slug] || []), HOME_FAQ[3], HOME_FAQ[8]], { photoName: ind.photo, title: `${ind.name}: questions owners ask` })}
    ${ctaBlock()}`,
    mount: (root) => wireStrip(root),
  };
}

PAGES.work = (parts) => {
  if (parts[1]) return WRK[parts[1]] ? casePage(WRK[parts[1]]) : PAGES["404"]();
  const filters = [["all", "All work"], ...SERVICES.map((s) => [s.slug, s.name])].filter(([k]) => k === "all" || WORK.some((w) => w.tags.includes(k)));
  return {
    title: "Our work",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Work we've built, <span class="hl">honestly labelled</span></h1><p class="lead">Websites, AI phone lines, receptionists, commercials and press plans for people we know. Some are live, some are built and waiting, some are plans. We tell you which.</p></div></section>
    <section class="sec" style="padding-top:10px"><div class="wrap"><div class="wf-groups">
      <div class="wf-row"><span class="label">By problem</span><div class="work-filters" role="group" aria-label="Filter work by problem">${filters.slice(0, 1).map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="true">${esc(l)}</button>`).join("")}${PATHWAYS.map((p) => `<button type="button" data-f="path:${p.key}" aria-pressed="false">${esc(p.label)}</button>`).join("")}</div></div>
      <div class="wf-row"><span class="label">By service</span><div class="work-filters" role="group" aria-label="Filter work by service">${filters.slice(1).map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="false">${esc(l)}</button>`).join("")}</div></div></div>
    <p class="fine wf-count" data-wf-count aria-live="polite">Showing all ${WORK.length}.</p>
    <h2 class="sr">All work</h2>
    <div class="work-grid" data-wgrid>${WORK.map((w) => `<div data-tags="${w.tags.join(" ")}" data-paths="${PATHWAYS.filter((p) => p.work.includes(w.slug)).map((p) => p.key).join(" ")}">${workCard(w, "(max-width: 640px) 100vw, 33vw")}</div>`).join("")}</div>${workDisclaimer}</div></section>
    ${ctaBlock()}`,
    mount: (root) => {
      const btns = $$("[data-f]", root);
      btns.forEach((b) => b.addEventListener("click", () => {
        btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const f = b.dataset.f; const [kind, key] = f.startsWith("path:") ? ["paths", f.slice(5)] : ["tags", f];
        const cards = $$("[data-tags]", root);
        cards.forEach((c) => { c.hidden = f !== "all" && !c.dataset[kind].split(" ").includes(key); });
        const shown = cards.filter((c) => !c.hidden).length;
        $("[data-wf-count]", root).textContent = f === "all" ? `Showing all ${cards.length}.` : `Showing ${shown} of ${cards.length}: ${b.textContent}.`;
      }));
    },
  };
};

// Case studies with nothing to open get a band that shows how the work works. Every screen is a labelled sample.
const caseBand = (pill, title, lead, left, right) => `<section class="sec panel p-ink"><div class="wrap cx-grid">
  <div class="rv"><span class="pill" style="justify-self:start">${esc(pill)}</span><h2 class="d-m" style="color:#fff;margin-top:14px">${title}</h2><p class="lead">${esc(lead)}</p>${left}</div>
  <div class="cx-media rv">${right}</div></div></section>`;
const cxSteps = (steps) => `<ol class="cx-steps">${steps.map(([t, dd], i) => `<li><span class="n">${pad2(i + 1)}</span><span><b>${esc(t)}</b>${dd ? `<small>${esc(dd)}</small>` : ""}</span></li>`).join("")}</ol>`;
const CASE_EXTRA = {
  "three-business-receptionist": () => caseBand("How it works", `One line, <span class="neon-word">three businesses</span>`, "The assistant works out which business the caller wants, answers from that business's own facts, and sends the summary to the right person.",
    cxSteps([["A call comes in", "On the shared line."], ["It says it's an AI", "And that the call is recorded."], ["It finds the right business", "Patio, vending or lights, from what the caller says."], ["It answers from that business's facts", "Each business has its own."], ["The right person gets the summary", "And calls back."]]),
    `${mocks.route()}<p class="cx-cap">Sample routing. Tested in simulated calls before any line goes live.</p>`),
  "fridge-commercial": () => caseBand("How it's made", `A commercial, <span class="neon-word">labelled honestly</span>`, "A script the owner approved, scenes made with AI tools from real product photos, and nothing runs until the owner approves the cut.",
    cxSteps([["Script and shot list", "Approved by the owner first."], ["Scenes from real photos", "Made with AI tools, checked by a person."], ["Labelled where it matters", "AI-made work says so."], ["The owner approves the cut", "Then a version for social."]]),
    `${mocks.video()}<p class="cx-cap">Sample frame. The finished spot is still in progress.</p>`),
  "artist-press-plan": () => caseBand("The plan, week by week", `A release week, <span class="neon-word">planned out</span>`, "A concept plan shared with the artist's permission: who hears about the release, and when.",
    cxSteps([["Audit first", "Streaming, social and press, as they stand today."], ["Pitch list", "Press, playlists and venues that fit the music."], ["Release week", "Pitches go out. Editors decide what runs."], ["Site and press kit", "One place for bookers and reporters."]]),
    `${mocks.launch()}<p class="cx-cap">Sample timeline. A concept, not a booked campaign.</p>`),
  "this-site": () => `<section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Try it here</span><h2 class="d-m" style="color:#fff">This site is <span class="neon-word">the sample</span></h2></div>
    <div class="cx-tiles">${[["play", "See it work", "Every demo, honestly labelled", "#/see-it-work"], ["chat", "Ask our AI", "It says it's an AI", null], ["spark", "Free tools", "No sign-up", "#/tools"], ["check", "Build my plan", "Four taps to a draft plan", "#/start"], ["phone", "Austin at 9 p.m.", "One customer, three points of view", "#/nine-pm"], ["layers", "A plain-words guide", "Nine questions before you buy an AI phone line", "#/guides/ai-phone-questions"]].map(([ic, t, dd, h]) => h ? `<a class="cx-tile rv" href="${h}"><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small></a>` : `<button type="button" class="cx-tile rv" data-open-chat><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small></button>`).join("")}</div></div></section>`,
};

// Proof ledger: the same seven lines on every case. Results stay "Not measured yet" without a baseline, dates and the client's OK.
function ledgerBlock(w) {
  const L = CASE_LEDGER[w.slug]; if (!L) return "";
  const open = w.tel ? btn("Call the line", `tel:${w.tel}`, { v: "neon", size: "s" }) : w.link ? btn("Open it", w.link, { v: "neon", size: "s", attrs: EXT }) : "";
  const checked = L.checked ? `Link opened and working, ${esc(L.checked)}` : w.tel ? "A phone line: call it any time to check it yourself" : "No public link to check yet";
  const rows = [
    ["check", "Status", `${statusTag(w.status)}<span>${esc(STATUS_MEANING[w.status] || "")}</span>`],
    ["search", "What you can check", `<span>${esc(L.see)}</span>${open}`],
    ["users", "Who did what", `<ul class="lg-who">${L.who.map(([n, x]) => `<li><b>${esc(n)}</b><span>${esc(x)}</span></li>`).join("")}</ul>`],
    ["chart", "Measured result", `<span><b>Not measured yet.</b> We show a number only with a starting point, a date range and the client's OK.</span>`],
    ["layers", "Where the facts come from", `<span>${esc(L.source)}</span>`],
    ["calendar", "Last checked", `<span>${checked}</span>`],
    ["shield", "What we don't claim", `<span>${esc(L.limits)}</span>`],
  ];
  return `<section class="sec panel p-mist ledger-sec" aria-labelledby="lg-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">${icon("shield")} Proof ledger</span><h2 class="d-m" id="lg-h">What this case can show, <span class="hl">and what it can't</span></h2></div><p class="lead">The same seven lines on every case, so you can compare them fairly.</p></div>
    <dl class="ledger rv">${rows.map(([ic, k, v]) => `<div class="lg-row"><dt><span class="ic" aria-hidden="true">${icon(ic)}</span>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>
  </div></section>`;
}

function casePage(w) {
  const others = WORK.filter((x) => x !== w).slice(0, 5);
  const now = LIVE_WORK.filter((x) => x.work === w.slug);
  return {
    title: w.title, dark: true,
    html: `<section class="panel p-photo page-hero"><div class="bg">${photo(CASE_HERO[w.slug] || w.photo, { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/work">${icon("back")}Our work</a><span class="pill" style="justify-self:start">${esc(w.status)}</span><h1 class="d-xl" style="color:#fff">${esc(w.title)}</h1><p class="lead">${esc(w.client)}</p>${CASE_STOCK[w.slug] ? `<p class="fine" style="color:var(--on-ink-mute);margin:0">${esc(CASE_STOCK[w.slug])}</p>` : ""}</div></section>
    <section class="sec"><div class="wrap case">
      <div class="rv"><h2>The problem</h2><p>${esc(w.problem)}</p><h2>What we built</h2><ul class="ticks">${w.built.map((b) => `<li>${icon("check")}<span>${esc(b)}</span></li>`).join("")}</ul><h2>What's next</h2><p>${esc(w.next)}</p></div>
      <aside class="case-box rv"><p class="label">Status</p><div>${statusTag(w.status)}</div>${w.permission ? `<p class="label" style="margin-top:8px">Permission</p><div><span class="tag tag-concept">${esc(w.permission)}</span></div>` : ""}<p class="label" style="margin-top:8px">Services</p><div class="row">${w.tags.map((t) => `<a class="tag" href="#/services/${t}" style="text-decoration:none">${esc(SVC[t].name)}</a>`).join("")}</div>
        ${w.tel ? btn("Call and test it yourself", `tel:${w.tel}`, { v: "neon" }) : ""}${w.link ? btn(w.linkLabel || "See the live site", w.link, { v: "ink", attrs: EXT }) : ""}${w.film && FILM_URL ? btn("Open the 3D film", FILM_URL, { v: "ink", attrs: FILM_EXT }) : ""}
        ${w.permission ? '<p class="fine" style="margin:6px 0 0">Shown while the client\'s OK is pending. Details may change.</p>' : ""}</aside>
    </div></section>
    ${ledgerBlock(w)}
    ${CASE_EXTRA[w.slug]?.() || ""}
    ${now.length ? liveSection(now, { title: `What it looks like <span class="hl">right now</span>`, lead: "Open it yourself. It's the real thing, labelled honestly.", pill: now[0].status }) : ""}
    <section class="sec" style="padding-top:0"><div class="wrap head center rv"><h2 class="d-m">More work</h2></div><div class="strip" data-strip style="margin-top:32px">${others.map((x) => workCard(x)).join("")}</div></section>
    ${ctaBlock()}`,
    mount: (root) => wireStrip(root),
  };
}

PAGES["how-we-work"] = () => ({
  title: "How we work",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">People first. <span class="hl">AI where it helps.</span></h1><p class="lead">We're not a software login. We're a small crew that sits with you, builds it with you, and keeps it running with you. AI makes us faster; it never makes the decisions.</p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("Your first year, stage by stage", "#/journey", { v: "ink", size: "l" })}${btn("Trust center", "#/trust", { v: "soft", size: "l" })}</div></div></section>
  <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Every project</span><h2 class="d-m">${["Four", "Five", "Six", "Seven", "Eight"][PROCESS.length - 4] || PROCESS.length} steps, start to forever</h2></div>${stepsBlock()}</div></section>
  ${onboardingBlock()}
  ${approvalBlock()}
  ${reportBlock()}
  <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Who does what</span><h2 class="d-m" style="color:#fff">What people do. What AI does.</h2></div>
    <div class="callbox" style="margin-top:32px;align-items:start">
      <div class="step rv"><span class="n">People</span><h3>Our team</h3><ul class="ticks">${["Listen to your problems and decide what to build", "Write the plan and set prices (Amy)", "Approve every word that goes to a customer, with you", "Pitch reporters and follow up", "Check the AI's work every month", "Fix anything we built that breaks"].map((t) => `<li>${icon("check")}<span>${t}</span></li>`).join("")}</ul></div>
      <div class="step rv"><span class="n">AI</span><h3>Our tools</h3><ul class="ticks">${["Answer after-hours calls, and say it's an AI", "Draft replies, quotes and posts for a person to approve", "Check what AI search tools say about you", "Sort and summarize calls and messages", "Speed up the website build", "Never call or text anyone first"].map((t) => `<li>${icon("check")}<span>${t}</span></li>`).join("")}</ul></div>
    </div></div></section>
  <section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Compared with</span><h2 class="d-m">Us vs. do-it-yourself software</h2></div>
    <div class="cmp rv" role="table" aria-label="Neon Neighbor compared with do-it-yourself software"><div class="cmp-row" role="row"><div role="columnheader">What you get</div><div role="columnheader">${esc(BRAND.name)}</div><div role="columnheader">DIY software</div></div>
    ${COMPARE.map(([t, a, b]) => `<div class="cmp-row" role="row"><div role="cell">${esc(t)}</div><div role="cell">${a ? `<span class="yes">${icon("check")}</span><span class="sr">Yes</span>` : ""}</div><div role="cell">${b === null ? "Varies" : b ? icon("check") : `${icon("x")}<span class="sr">Usually not</span>`}</div></div>`).join("")}</div></div></section>
  <section class="sec"><div class="wrap"><div class="svc-chips svc-chips-3">${[["check", "Twelve questions for any agency", "Ask us these, and anyone else", "#/tools/agency-scorecard"], ["shield", "What you can hold us to", "Our promises, in the trust center", "#/trust"], ["calendar", "Your first year", "Every stage, from hello to a year later", "#/journey"]].map(([ic, t, dd, h]) => `<a class="svc-chip rv" href="${h}"><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small><span class="link-arrow">Open<span class="chip-a">${icon("arrow")}</span></span></a>`).join("")}</div></div></section>
  ${faqBlock(HOME_FAQ)}
  ${ctaBlock()}`,
});

// Who owns what, so a visitor knows who they'll work with on each part.
const owns = (who, list) => `<p class="label owns-h">What ${esc(who)} owns</p><ul class="owns">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
PAGES.about = () => ({
  title: "About us",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Your neighbors who <span class="hl">build the internet stuff</span></h1><p class="lead">${esc(BRAND.name)} is a small Austin crew. One of us has spent years getting local businesses into the news. One of us builds websites, AI tools and the systems behind them. Together we do the parts of running a business that nobody has time for.</p></div></section>
  <section class="sec" aria-labelledby="who-h"><div class="wrap"><h2 class="sr" id="who-h">Who we are</h2><div class="people">
    <article class="person rv"><div class="ph ph-mono" aria-hidden="true"><span>A</span></div><div><span class="pill" style="justify-self:start">Marketing and press</span><h3>Amy Reilly</h3><p>Amy runs McMurrough &amp; Associates, an Austin marketing and public relations practice with a public record going back to at least 2004. Amy finds the real story, writes it straight and gets it in front of the reporters who cover it. Amy also sets every price and reads every plan.</p>${owns("Amy", ABOUT_OWNS.amy)}</div></article>
    <article class="person rv"><div class="ph ph-mono" aria-hidden="true"><span>P</span></div><div><span class="pill" style="justify-self:start">Websites, AI and systems</span><h3>Pavan</h3><p>Pavan builds the websites, AI phone lines and assistants, lead capture, dashboards and automations, and the tests that keep them working. Everything is built in front of you, tested with you, and kept running after launch.</p>${owns("Pavan", ABOUT_OWNS.pavan)}</div></article>
  </div><p class="fine" style="margin-top:14px">Bios are drafts awaiting approval.</p></div></section>
  ${brandLinesBlock()}
  <section class="sec panel p-mist"><div class="wrap roots">
    <div class="rv"><span class="pill" style="justify-self:start">Our roots</span><h2 class="d-m" style="margin-top:16px">The method is older <span class="hl">than the tools</span></h2>
      <p class="lead">Around 2005, Amy's firm described its process in six words, and listed phone scripts, follow-up systems and tracking next to publicity. The idea still holds: attention only pays off when someone answers and follows through. Today the follow-through also means fast websites, simple CRMs and AI that says it's AI.</p>
      <p class="fine">Source: the firm's archived website, about 2005. Wording pending Amy's OK.</p></div>
    <ol class="chain rv">${["Research", "Plan", "Publicity", "Marketing", "Advertising", "Repeat"].map((t, i) => `<li><span class="n">0${i + 1}</span><b>${t}</b></li>`).join("")}</ol>
  </div></section>
  <section class="sec panel p-ink promise"><div class="wrap"><span class="pill">How we behave</span><h2 class="d-m" style="margin-top:18px;color:#fff">Plain rules we don't bend</h2><div class="caps">${PROMISES.map(([t, d]) => `<div class="cap rv"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}</div><div class="row" style="margin-top:22px">${btn("Read the words we work by", "#/credo", { v: "neon" })}</div></div></section>
  ${ctaBlock()}`,
});

PAGES.pricing = () => ({
  title: "Pricing",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Priced for <span class="hl">your problem</span>, not a package</h1><p class="lead">We don't post prices, because a one-truck plumber and a three-location venue need different things. After a first conversation, Amy sets the price and puts it in writing before any work starts.</p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("Ask our AI", null, { v: "ink", size: "l", attrs: "data-open-chat" })}</div></div></section>
  <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">How a price gets set</span><h2 class="d-m" style="color:#fff">One honest number, <span class="neon-word">in writing</span></h2></div>
    <ol class="pr-flow">${[["chat", "You tell us the problem", "In your own words, on the contact page or in Build my plan."], ["users", "A short sit-down", "Amy or Pavan asks a few questions. No sales deck."], ["layers", "One written plan", "What we'd build first, what it costs, and what we need from you."], ["check", "You say yes or no", "Nothing starts, and nothing is billed, until you say yes."]].map(([ic, t, dd], i) => `<li class="rv"><span class="ic">${icon(ic)}</span><small>0${i + 1}</small><b>${esc(t)}</b><span>${esc(dd)}</span></li>`).join("")}</ol></div></section>
  <section class="sec"><div class="wrap"><div class="head rv"><h2 class="d-m">What shapes your price</h2></div><div class="steps">${[["Which services", "Start with one. Add more when it's working."], ["How big", "Pages, locations, phone lines, how many calls."], ["How hands-on", "Done for you, built together, or taught to you."], ["How long", "One-time builds, or month-to-month care."]].map(([t, d], i) => `<div class="step rv"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
  <section class="sec panel p-mist"><div class="wrap callbox"><div class="rv"><span class="pill">Always included</span><h2 class="d-m" style="margin:16px 0">Every plan, every price</h2><ul class="ticks">${["A sit-down before anything is sold", "A written plan with the price on it", "You approve every word and post", "Every AI says it's an AI", "You own your website and domain", "If something we built breaks, we fix it, on the terms in your written plan"].map((t) => `<li>${icon("check")}<span>${t}</span></li>`).join("")}</ul></div><div class="rv" style="display:grid;place-items:center">${mocks.care()}</div></div></section>
  ${faqBlock([["Why no prices on the site?", "Because we'd be guessing. We'd rather understand the problem and give you one honest number in writing."], ["Do you lock me into a contract?", "We'll agree the terms in writing before we start. Care after launch runs month to month."], ["Is the first conversation free?", "Yes. If we can't help, we'll tell you who can."], ["Can I start small?", "Yes. Start with one service and add more when it's working."], ["Can I stop care after launch?", "Care after launch runs month to month, on the terms in your written plan."]])}
  ${ctaBlock()}`,
});

// ---------------------------------------------------------------- plan builder
const plan = { name: "", kind: null, pain: [], have: [], pace: null, skip: [] };
// Pathway cards preload Build my plan with the matching answers.
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-path-plan]"); if (!b) return;
  const p = PATHWAYS.find((x) => x.key === b.dataset.pathPlan); if (!p) return;
  plan.pain = [...p.plan]; plan.skip = [];
  navTo("#/start");
});
PAGES.start = () => ({
  title: "Build my plan", dark: true,
  html: `<section class="panel p-photo page-hero plan-hero"><div class="bg">${photo("meeting-notes", { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><span class="pill" style="justify-self:start">${icon("spark")} Free · no email needed to see it</span><h1 class="d-xl" style="color:#fff">Build my plan <span class="neon-word">in four taps</span></h1><p class="lead">Answer four quick questions and your plan builds itself as you tap. Like what you see? Send it to us. All it takes to get started is a short conversation.</p>
    <ul class="plan-promises">${[["check", "Not a quote.", "Amy sets prices after you talk."], ["shield", "Nothing goes live", "without your OK."], ["users", "A person reads", "every plan we get."]].map(([ic, b, s]) => `<li><span class="ic">${icon(ic)}</span><span><b>${b}</b> ${s}</span></li>`).join("")}</ul></div></section>
  <section class="sec plan-sec"><div class="wrap plan-grid">
    <div class="plan-left">
      <div class="plan-prog"><span data-plan-prog-t>0 of 4 answered</span><span class="pp-bar" aria-hidden="true"><i data-plan-prog></i></span></div>
      <label class="plan-name"><b>Your business name <small>(optional)</small></b><input class="field" data-pname placeholder="Example Plumbing Co." value="${esc(plan.name)}" autocomplete="organization"></label>
      <h2 class="sr">Four questions</h2>
      <div class="qs">${PLAN_STEPS.map((s, i) => `<div class="q-block" data-q="${s.key}"><div class="q-h"><span class="q-n" aria-hidden="true">${i + 1}</span><h3>${esc(s.q)}${s.multi ? ' <span class="fine" style="font-style:normal">(pick any)</span>' : ""}</h3><span class="q-ok" aria-hidden="true">${icon("check")}</span></div><div class="opts">${s.options.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${s.multi ? plan[s.key].includes(v) : plan[s.key] === v}">${esc(l)}</button>`).join("")}</div></div>`).join("")}</div>
    </div>
    <aside class="plan-right" aria-label="Your draft plan"><div class="plan-paper"><div class="pp-head"><span class="label">Your draft plan</span><span class="pp-stamp">Not a quote</span></div><div class="plan-out" data-plan-out aria-live="polite"></div></div></aside>
  </div></section>
  <section class="sec panel p-ink plan-send" id="plan-send" aria-labelledby="ps-h"><div class="wrap ps-grid">
    <div class="ps-copy rv"><span class="pill" style="justify-self:start">Next step</span><h2 class="d-m" id="ps-h" style="color:#fff">Send us your plan. <span class="neon-word">We'll take it from there.</span></h2><p class="lead">All we need is a short conversation: a few questions about your business, in plain words. No sales deck.</p>
      <ol class="ps-steps">${PLAN_NEXT.map(([ic, t, d], i) => `<li><span class="ic">${icon(ic)}</span><span><small>0${i + 1}</small><b>${esc(t)}</b><span>${esc(d)}</span></span></li>`).join("")}</ol></div>
    <form class="ps-form rv" data-plan-send novalidate>
      <div class="ps-head"><span class="ps-av" aria-hidden="true">${icon("mail")}</span><div><b>Send it to Amy</b><small>Your plan is attached automatically.</small></div></div>
      <label>Your name<input class="field" name="n" autocomplete="name" maxlength="100" required aria-describedby="ps-err-n"><small class="err" id="ps-err-n" hidden>Please add your name.</small></label>
      <label>Best way to reach you<input class="field" name="c" maxlength="200" required placeholder="Phone number or email" aria-describedby="ps-err-c"><small class="err" id="ps-err-c" hidden>Add a phone number or an email, so we can get back to you.</small></label>
      <label>Best time for a short call<select class="field" name="t">${["Any time", "Mornings", "Afternoons", "Evenings"].map((x) => `<option>${x}</option>`).join("")}</select></label>
      <label><span>Anything else? <small>(optional)</small></span><textarea class="field" name="m" rows="3" maxlength="4000" placeholder="What's going on, in your own words"></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      ${btn("Send my plan", null, { v: "neon", size: "l", attrs: 'type="submit"', cls: "btn-block" }).replace('type="button" ', "")}
      <p class="fine" style="margin:0">${BRAND.inbox ? "Opens your own email app with everything filled in. You press send." : "A person reads every plan. We use these details only to get back to you."}</p>
      <p class="note" data-ps-sent tabindex="-1" hidden></p>
    </form>
  </div></section>`,
  mount: (root) => {
    const out = $("[data-plan-out]", root);
    let text = "";
    const progress = () => {
      const done = [plan.kind, plan.pain.length, plan.have.length, plan.pace].filter(Boolean).length;
      $("[data-plan-prog-t]", root).textContent = done === 4 ? "All four answered. Your plan is ready." : `${done} of 4 answered`;
      $("[data-plan-prog]", root).style.setProperty("--p", String(done / 4));
      $$("[data-q]", root).forEach((q) => { const k = q.dataset.q; q.classList.toggle("done", Array.isArray(plan[k]) ? plan[k].length > 0 : !!plan[k]); });
    };
    const draw = () => {
      progress();
      if (!plan.pain.length) {
        text = `Draft plan${plan.name ? " for " + plan.name : ""} · ${BRAND.name}\nNo problem picked yet.`;
        out.innerHTML = `<div class="pp-empty"><p><b>Your plan shows up here.</b> Start with question 2: what's hurting most right now?</p>${["Websites", "Front Desk", "Get Found"].map((n) => `<div class="pp-ghost" aria-hidden="true"><i></i><span><b>${n}</b><small></small></span></div>`).join("")}</div>`;
        return;
      }
      // The visitor's own picks come first. Add-ons we suggest say why, and can be removed.
      const chosen = [...new Set(plan.pain.map((p) => PLAN_MAP[p]).filter(Boolean))];
      const extras = [...(plan.have.includes("website") || chosen.includes("websites") ? [] : ["websites"]), "care"];
      const picks = [...chosen, ...extras.filter((k) => !plan.skip.includes(k))];
      const removed = extras.filter((k) => plan.skip.includes(k));
      const painLabel = Object.fromEntries(PLAN_STEPS[1].options);
      const because = (k) => (chosen.includes(k) ? `Because you picked "${plan.pain.filter((p) => PLAN_MAP[p] === k).map((p) => painLabel[p]).join('" and "')}"` : k === "websites" ? "Suggested, because you don't have a website yet. Optional." : "Suggested, so it keeps working after launch. Optional.");
      const skipped = Object.keys(PLAN_SKIP_WHY).filter((k) => !picks.includes(k) && !removed.includes(k) && (k !== "websites" || plan.have.includes("website")));
      const noAI = !picks.some((k) => ["front-desk", "ai-agents"].includes(k));
      const why = { "front-desk": "So calls after hours get a real answer.", "get-found": "So people find you on Google, Maps and AI answers.", websites: "So people land somewhere fast and clear.", systems: "So every lead gets an owner and a follow-up.", "ai-agents": "So the busywork drafts itself for your OK.", spotlight: "So your story reaches reporters.", "content-video": "So you show up without spending your evenings posting.", care: "So it keeps working after launch." };
      const pace = { done: "We do it, you approve it.", together: "We build it side by side.", teach: "We build it and teach you to run it." }[plan.pace] || "We'll decide together how hands-on you want to be.";
      const unsure = plan.pain.includes("unsure");
      const row = (k, i) => { const [people, ai, approve, first] = SERVICE_PLAN[k]; return `<div class="plan-card"><a class="plan-row" href="#/services/${k}" style="text-decoration:none"><span class="ic">${icon(SVC[k].icon)}</span><div><b>${i}. ${esc(SVC[k].name)}</b><small>${esc(why[k])}</small></div>${icon("arrow")}</a><p class="pp-why">${icon(chosen.includes(k) ? "check" : "spark")}<span>${esc(because(k))}</span>${extras.includes(k) ? `<button type="button" class="pp-x" data-plan-skip="${k}" aria-label="Remove ${esc(SVC[k].name)} from the plan">Remove</button>` : ""}</p><dl class="plan-dl"><div><dt>${icon("users")}People</dt><dd>${esc(people)}</dd></div><div><dt>${icon("spark")}AI</dt><dd>${esc(ai)}</dd></div><div><dt>${icon("check")}You approve</dt><dd>${esc(approve)}</dd></div><div><dt>${icon("arrow")}First thing you get</dt><dd>${esc(first)}</dd></div></dl></div>`; };
      const start = unsure ? `<div class="plan-card"><a class="plan-row" href="#/tools/lead-leak-check" style="text-decoration:none"><span class="ic">${icon("search")}</span><div><b>1. A look under the hood</b><small>Not sure? We start by checking your site, profile, phone and follow-up, and show you what we find.</small></div>${icon("arrow")}</a></div>` : "";
      out.innerHTML = `<p class="pp-for">${plan.name ? `For <b>${esc(plan.name)}</b>` : "For your business"}</p>${start}${picks.map((k, i) => row(k, i + 1 + (unsure ? 1 : 0))).join("")}${removed.length ? `<p class="pp-removed">Left out for now: ${removed.map((k) => `<button type="button" class="pp-back" data-plan-add="${k}">${esc(SVC[k].name)} <span aria-hidden="true">+</span><span class="sr">, add it back</span></button>`).join(" ")}</p>` : ""}${noAI ? `<p class="pp-noai">${icon("check")}<span><b>Nothing here puts AI in front of your customers.</b> AI only helps us behind the scenes.</span></p>` : ""}${skipped.length ? `<details class="pp-skip"><summary>What we left out, and why</summary><ul>${skipped.map((k) => `<li><b>${esc(SVC[k].name)}</b><span>${esc(PLAN_SKIP_WHY[k])}</span></li>`).join("")}</ul></details>` : ""}<p class="note">${esc(pace)} This is a draft built from your answers by simple rules, not a quote. Amy reads every plan and sets the price after a first conversation.</p><div class="row">${btn("Send this plan to Amy", null, { v: "neon", size: "l", attrs: "data-plan-go-send" })}${btn("Copy my plan", null, { v: "soft", attrs: "data-plan-copy" })}${btn("Save as a file", null, { v: "soft", attrs: "data-plan-save hidden" })}${btn("Ask our AI about it", null, { v: "ink", attrs: "data-open-chat" })}</div><p class="fine" data-plan-msg aria-live="polite"></p>`;
      const lead = unsure ? 2 : 1;
      text = [`Draft plan${plan.name ? " for " + plan.name : ""} · ${BRAND.name}`, "Built from your answers by simple rules. Not a quote. Amy reads every plan and sets the price after a first conversation.", "",
        ...(unsure ? ["1. A look under the hood: we check your site, profile, phone and follow-up, and show you what we find.", ""] : []),
        ...picks.flatMap((k, i) => { const [people, ai, approve, first] = SERVICE_PLAN[k]; return [`${i + lead}. ${SVC[k].name}: ${why[k]}`, `   Why it's here: ${because(k)}`, `   People: ${people}`, `   AI: ${ai}`, `   You approve: ${approve}`, `   First thing you get: ${first}`, ""]; }),
        ...(removed.length ? [`Left out for now: ${removed.map((k) => SVC[k].name).join(", ")}`, ""] : []),
        pace].join("\n");
      const msg = $("[data-plan-msg]", out);
      $$("[data-plan-skip]", out).forEach((b) => b.addEventListener("click", () => { plan.skip = [...new Set([...plan.skip, b.dataset.planSkip])]; draw(); $("[data-plan-add]", out)?.focus(); }));
      $$("[data-plan-add]", out).forEach((b) => b.addEventListener("click", () => { plan.skip = plan.skip.filter((x) => x !== b.dataset.planAdd); draw(); $(`[data-plan-skip="${b.dataset.planAdd}"]`, out)?.focus(); }));
      $("[data-plan-go-send]", out).addEventListener("click", () => {
        $("#plan-send", root).scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "start" });
        setTimeout(() => $("[data-plan-send] [name=n]", root)?.focus({ preventScroll: true }), motionOff() ? 0 : 600);
      });
      $("[data-plan-copy]", out).addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(text); msg.textContent = "Copied. Paste it anywhere."; }
        catch {
          // Clipboard can be blocked inside an embedded viewer: show the text, selected, so it can be copied by hand.
          msg.textContent = "Copying isn't allowed here. Select the text below and copy it.";
          let ta = $("[data-plan-ta]", out);
          if (!ta) { ta = document.createElement("textarea"); ta.className = "field"; ta.rows = 9; ta.readOnly = true; ta.dataset.planTa = ""; ta.setAttribute("aria-label", "Your plan as text"); msg.after(ta); }
          ta.value = text; ta.select();
        }
      });
      getDownloads().then((dl) => {
        const b = $("[data-plan-save]", out); if (!dl || !b) return;
        b.hidden = false;
        b.addEventListener("click", async () => {
          try { await dl.save({ filename: "my-draft-plan.txt", data: text }); msg.textContent = "Saved."; }
          catch (e) {
            msg.textContent = e?.code === "declined" ? "Not saved." : e?.code === "rate_limited" ? "One moment, then try again." : "Saving isn't available here.";
            if (!["declined", "rate_limited"].includes(e?.code)) b.hidden = true;
          }
        });
      });
    };
    let nameT = null;
    $("[data-pname]", root).addEventListener("input", (e) => { plan.name = e.target.value.trim(); clearTimeout(nameT); nameT = setTimeout(draw, 600); });
    $$("[data-q]", root).forEach((q) => {
      const step = PLAN_STEPS.find((s) => s.key === q.dataset.q);
      $$("button", q).forEach((b) => b.addEventListener("click", () => {
        if (step.multi) {
          const set = plan[step.key];
          set.includes(b.dataset.v) ? set.splice(set.indexOf(b.dataset.v), 1) : set.push(b.dataset.v);
          b.setAttribute("aria-pressed", String(set.includes(b.dataset.v)));
        } else {
          plan[step.key] = b.dataset.v;
          $$("button", q).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        }
        draw();
      }));
    });
    // Send: checks the two required fields, then posts the plan to /api/inquiry. If that isn't set up,
    // it hands the plan to the visitor's own email app once an inbox is approved, or says plainly that nothing was sent.
    const form = $("[data-plan-send]", root);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const n = form.elements.n.value.trim(); const c = form.elements.c.value.trim();
      const ok = { n: !!n, c: reachOk(c) };
      Object.entries(ok).forEach(([k, good]) => { form.elements[k].setAttribute("aria-invalid", String(!good)); $(`#ps-err-${k}`, form).hidden = good; });
      if (!ok.n || !ok.c) { (ok.n ? form.elements.c : form.elements.n).focus(); return; }
      const note = form.elements.m.value.trim();
      const body = [`Name: ${n}`, `Reach me at: ${c}`, `Best time for a call: ${form.elements.t.value}`, ...(note ? [`Note: ${note}`] : []), "", text].join("\n");
      const sent = $("[data-ps-sent]", form);
      const submit = $("[type=submit]", form);
      submit.disabled = true;
      const { state, fields = [] } = await sendInquiry({ kind: "plan", name: n, contact: c, time: form.elements.t.value, message: note, plan: text, website: form.elements.website?.value || "" });
      submit.disabled = false;
      if (state === "sent") {
        sent.textContent = "Sent. A person on our team reads every plan and will get back to you.";
      } else if (state in FORM_TEXT) {
        if (state === "invalid") markFields(form, fields, { name: "n", contact: "c", message: "m" }, "ps-err-");
        sent.textContent = FORM_TEXT[state];
      } else if (BRAND.inbox) {
        window.location.href = `mailto:${BRAND.inbox}?subject=${encodeURIComponent(`My plan${plan.name ? " for " + plan.name : ""}`)}&body=${encodeURIComponent(body)}`;
        sent.textContent = "Your email app should open with your plan filled in. Press send there, and Amy will get back to you.";
      } else {
        sent.textContent = "Thanks. This is a preview of the site, so nothing was sent. Before launch, your plan and details go straight to Amy's inbox.";
      }
      sent.hidden = false; sent.focus();
    });
    draw();
  },
});

PAGES.contact = () => ({
  title: "Contact",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Tell us <span class="hl">what's going on</span></h1><p class="lead">A real person reads this. Tell us the problem in your own words and we'll set up a sit-down.</p></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap ct-grid"><form class="tool-box" data-contact novalidate>
    <p class="fine" style="margin:0">Your name, a way to reach you and the message are required.</p>
    <label style="display:grid;gap:6px;font-weight:600">Your name<input class="field" name="n" autocomplete="name" maxlength="100" required aria-describedby="err-n"><small class="err" id="err-n" hidden>Please add your name.</small></label>
    <label style="display:grid;gap:6px;font-weight:600">Best way to reach you<input class="field" name="c" maxlength="200" required placeholder="Phone number or email" aria-describedby="err-c"><small class="err" id="err-c" hidden>Add a phone number or an email, so we can get back to you.</small></label>
    <label style="display:grid;gap:6px;font-weight:600">Business name<input class="field" name="b" autocomplete="organization" maxlength="120" value="${esc(plan.name)}"></label>
    <label style="display:grid;gap:6px;font-weight:600">What's going on?<textarea class="field" name="m" rows="5" maxlength="4000" required aria-describedby="err-m">${plan.pain.length ? esc("My plan: " + [...new Set(plan.pain.map((p) => (PLAN_MAP[p] ? SVC[PLAN_MAP[p]].name : "A look under the hood")))].join(", ")) : ""}</textarea><small class="err" id="err-m" hidden>Tell us a little about what's going on.</small></label>
    <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    ${btn("Send to Amy", null, { v: "neon", size: "l", attrs: 'type="submit"' }).replace('type="button" ', "")}
    <p class="note" data-sent hidden>This is a preview of the site, so nothing was sent. Before launch, this form goes straight to Amy's inbox.</p>
  </form>
  <aside class="ct-side">
    <div class="ct-next rv"><span class="pill">What happens next</span><h2 class="h-s">After you send it</h2><ol>${PLAN_NEXT.map(([ic, t, dd], i) => `<li><span class="ic">${icon(ic)}</span><span><small>0${i + 1}</small><b>${esc(i === 0 ? "You send your message" : t)}</b><span>${esc(i === 0 ? "It lands with Amy. No account, no sales funnel." : dd)}</span></span></li>`).join("")}</ol></div>
    <div class="ct-routes rv"><p class="label">Not ready to write?</p>${[["spark", "Build my plan in four taps", "#/start", ""], ["chat", "Ask our AI. It says it's an AI.", null, "data-open-chat"], ["phone", "Hear a sample call", null, 'data-open-call="plumbing"']].map(([ic, t, h, at]) => h ? `<a class="ct-route" href="${h}"><span class="ic">${icon(ic)}</span><b>${esc(t)}</b>${icon("arrow")}</a>` : `<button type="button" class="ct-route" ${at}><span class="ic">${icon(ic)}</span><b>${esc(t)}</b>${icon("arrow")}</button>`).join("")}</div>
    <div class="reach ct-reach rv">${[["users", "Who reads this", "A person on our team. Not a bot, and not a ticket queue."], ["home", "Where we work", "Austin and Central Texas. Ask us about elsewhere."]].map(([ic, t, d]) => `<div><span class="ic">${icon(ic)}</span><b>${t}</b><small>${d}</small></div>`).join("")}</div>
  </aside></div></section>
  ${faqBlock([["Who reads my message?", "A person on our team. Not a bot, and not a ticket queue."], ["Is the first conversation free?", "Yes. If we can't help, we'll tell you who can."], ["Do I need to know what I want?", "No. Tell us the problem in your own words. Working out the fix is our job."]], { title: "Before you write", photoName: "phone-workbench" })}`,
  mount: wireContact,
});

// Sends a form to /api/inquiry. Resolves { state, fields }: state is "sent", "invalid" (fields lists
// what the server rejected), "busy" (rate-limited), "off" (no endpoint, or not configured) or "failed".
// A slow server times out after 12 seconds. The visitor's words stay in the form either way.
async function sendInquiry(payload) {
  try {
    const res = await fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(12000) });
    if (res.ok) return { state: "sent" };
    if (res.status === 400) return { state: "invalid", fields: (await res.json().catch(() => ({}))).fields || [] };
    if (res.status === 429) return { state: "busy" };
    // 503: not configured. 404, 405, 501: a host with no endpoint at all.
    return { state: [404, 405, 501, 503].includes(res.status) ? "off" : "failed" };
  } catch {
    return { state: "failed" };
  }
}

// Marks the fields the server rejected. The API's field names map to the form's own.
function markFields(form, fields, names, errPrefix) {
  let first = null;
  fields.forEach((f) => {
    const el = names[f] && form.elements[names[f]]; if (!el) return;
    el.setAttribute("aria-invalid", "true");
    const err = form.querySelector(`#${errPrefix}${names[f]}`); if (err) err.hidden = false;
    first ??= el;
  });
  first?.focus();
}

const FORM_TEXT = {
  invalid: "Please check the fields marked above. Nothing was sent yet.",
  busy: "Too many messages from here in a short time, so nothing was sent. Please try again in a few minutes.",
  failed: "Something went wrong, so nothing was sent. Your words are still here. Please try again in a minute.",
};

// ---------------------------------------------------------------- free tools
PAGES.tools = (parts) => {
  if (parts[1] === "lit-up") return litUpPage();
  const t = parts[1] && TOOLS.find((x) => x.slug === parts[1]);
  if (parts[1] && !t) return PAGES["404"]();
  if (!t) return {
    title: "Free AI tools",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Free tools, <span class="hl">no sign-up</span></h1><p class="lead">Small tools we built to show how we work. The AI ones say they're AI and only ever write drafts for you.</p></div></section>
    <section class="sec" style="padding-top:20px"><div class="wrap"><a class="tool-feature rv" href="#/tools/lit-up"><span class="tf-bg" aria-hidden="true">${photo("neon-maker", { sizes: "100vw", decor: true })}</span><span class="tf-copy"><span class="tag tag-built" data-ai-off="Rules demo · Start here">Uses AI · Start here</span><b>Your business, lit up</b><small>Type your business name and watch it light up as a sign, with taglines and a sample greeting. Thirty seconds, no sign-up.</small><span class="btn btn-neon"><span>Light it up</span><span class="tile">${icon("arrow")}</span></span></span></a>
    <div class="svc-chips tool-grid">${TOOLS.filter((x) => x.slug !== "lit-up").map((x) => `<a class="svc-chip rv" href="#/tools/${x.slug}"><span class="ic">${icon(x.icon)}</span>${x.ai ? '<span class="tag tag-built" data-ai-off="Rules demo">Uses AI</span>' : '<span class="tag">No AI</span>'}<b>${esc(x.name)}</b><small>${esc(x.menu)}</small></a>`).join("")}</div></div></section>${ctaBlock()}`,
  };
  return { title: t.name, html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/tools">${icon("back")}Free tools</a><h1 class="d-l">${esc(t.name)}</h1><p class="lead">${esc(t.menu)}.</p></div></section><section class="sec" style="padding-top:20px"><div class="wrap">${toolBody(t.slug)}</div></section>${TOOL_NEXT[t.slug] ? `<section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">When you'd rather not do it yourself</span><h2 class="d-m">Where we <span class="hl">can help</span></h2></div><div class="ptiles ptiles-wide">${TOOL_NEXT[t.slug].map((s) => productTile(PRD[s])).join("")}</div></div></section>` : ""}${t.slug === "profile-checkup" ? auditBlock() : ""}${ctaBlock()}`, mount: (root) => wireTool(t.slug, root) };
};

// The products a tool's result points to.
const TOOL_NEXT = {
  "review-reply": ["review-requests", "google-profile"], "story-finder": ["press-releases", "media-kit", "launch-publicity"], "profile-checkup": ["google-profile", "local-seo", "ai-search"],
  "missed-call-math": ["ai-phone", "call-capture", "virtual-receptionist"], "press-room": ["press-releases", "media-kit", "launch-publicity"], "lead-leak-check": ["call-capture", "ai-crm", "smart-forms"],
  "blog-ideas": ["seo-blog", "local-seo"], "agency-scorecard": ["website-builder", "care-plan"], "quote-card": ["review-requests", "social-posts"],
};
function toolBody(slug) {
  if (slug === "agency-scorecard") return scorecardBody();
  if (slug === "quote-card") return quoteCardBody();
  if (slug === "press-room") return `<div class="pr-room" data-pr>
    <div class="tool-box pr-in"><p class="label">1 · Pick the moment</p><div class="opts" data-pr-m>${PR_MOMENTS.map((m, i) => `<button type="button" data-v="${m.key}" aria-pressed="${i === 0}">${esc(m.label)}</button>`).join("")}</div>
      <label style="display:grid;gap:6px;font-weight:600">Business or artist name<input class="field" data-pr-biz placeholder="Example Plumbing Co." autocomplete="organization"></label>
      <label style="display:grid;gap:6px;font-weight:600">What's true and new?<textarea class="field" data-pr-news rows="4" placeholder="We're opening a second location in Round Rock on March 3. It's the first plumbing shop in town with a free weekend repair class."></textarea></label>
      <p class="fine" style="margin:0">Interactive example. Nothing here is sent to anyone.</p></div>
    <div class="pr-out">
      <div class="pr-card"><p class="label">2 · Check the facts</p><div data-pr-facts>${PR_FACTS.map((f, i) => `<label class="check-row"><input type="checkbox" data-pr-fact="${i}"><span>${esc(f)}</span></label>`).join("")}</div><p class="fine" data-pr-fcount style="margin:0"></p></div>
      <div class="pr-card"><p class="label">3 · Story angles</p><ol class="pr-angles" data-pr-angles></ol><div class="tool-out" data-t-out aria-live="polite" hidden></div>${btn("Ask our AI for angles", null, { v: "ink", size: "s", attrs: 'data-t-go data-ai-off="Our AI is off here"' })}<p class="fine" data-t-note data-ai-off="Our live AI is off here, so the angles above are our templates. A person picks one and checks every fact." style="margin:0">AI drafts angles. A person picks one and checks every fact.</p></div>
      <div class="pr-card"><p class="label">4 · Press kit</p><div data-pr-kit></div></div>
      <div class="pr-card pr-wide"><p class="label">5 · Pitch draft</p><pre class="tool-out" data-pr-pitch></pre><p class="fine" style="margin:0">Demo draft. Amy writes and sends real pitches, one reporter at a time.</p></div>
      <div class="pr-card"><p class="label">6 · Approve</p>${btn("I approve this draft", null, { v: "neon", attrs: "data-pr-approve" })}<p class="note" data-pr-state aria-live="polite">Check all five facts first.</p></div>
      <div class="pr-card"><p class="label">7 · Follow-up plan</p><ul class="pr-follow">${[["Day 0", "Amy sends the pitch to reporters who cover this beat"], ["Day 3", "One polite follow-up, only if there's something new to add"], ["Day 10", "Close the loop and log what happened"]].map(([d, t]) => `<li><b>${d}</b><span>${t}</span></li>`).join("")}</ul><p class="fine" style="margin:0">No reporter replies are shown here, because we won't fake them. Editors decide what runs.</p></div>
    </div></div>`;
  if (slug === "lead-leak-check") return `<div class="tool-box"><div>${LEAK_CHECKS.map(([q], i) => `<label class="check-row"><input type="checkbox" data-lk="${i}"><span>${esc(q)}</span></label>`).join("")}</div><div style="display:flex;gap:18px;align-items:center"><span class="score" data-lk-score>8</span><span class="fine">possible leaks. Tick what's true today.</span></div><div data-lk-fixes></div><p class="fine" style="margin:0">A simple checklist. It doesn't measure anything on its own.</p></div>`;
  if (slug === "blog-ideas") return `<div class="tool-box"><label style="display:grid;gap:6px;font-weight:600">What does your business do?<input class="field" data-t-biz placeholder="Family-run plumbing company in Round Rock"></label><label style="display:grid;gap:6px;font-weight:600">Questions customers ask you<textarea class="field" data-t-in placeholder="How long does a water heater last? Is a tankless heater worth it? Why is my drain slow?"></textarea></label>${btn("Get five post ideas", null, { v: "neon", attrs: "data-t-go" })}<div class="tool-out" data-t-out aria-live="polite">Five post ideas show up here.</div><p class="fine" data-t-note data-ai-off="${RULES_NOTE}" style="margin:0">AI ideas only. A person writes and checks every post, and you approve it.</p></div>`;
  if (slug === "review-reply") return `<div class="tool-box"><label style="display:grid;gap:6px;font-weight:600">Your business name<input class="field" data-t-biz placeholder="Example Plumbing Co."></label><label style="display:grid;gap:6px;font-weight:600">Paste the review<textarea class="field" data-t-in placeholder="They showed up on time and fixed the leak fast, but the invoice was confusing."></textarea></label>${btn("Draft a reply", null, { v: "neon", attrs: "data-t-go" })}<div class="tool-out" data-t-out aria-live="polite">Your draft shows up here.</div><p class="fine" data-t-note data-ai-off="${RULES_NOTE}" style="margin:0">An AI writes the draft. You read it, change it, and post it yourself.</p></div>`;
  if (slug === "story-finder") return `<div class="tool-box"><label style="display:grid;gap:6px;font-weight:600">What does your business do?<input class="field" data-t-biz placeholder="Family-run holiday lighting company in Austin"></label><label style="display:grid;gap:6px;font-weight:600">Anything new or unusual lately?<textarea class="field" data-t-in placeholder="We lit up a children's hospital wing for free. Our oldest customer has been with us 15 years."></textarea></label>${btn("Find story ideas", null, { v: "neon", attrs: "data-t-go" })}<div class="tool-out" data-t-out aria-live="polite">Three story ideas show up here.</div><p class="fine" data-t-note data-ai-off="${RULES_NOTE}" style="margin:0">AI ideas only. Every fact has to be true, and editors decide what runs.</p></div>`;
  if (slug === "profile-checkup") return `<div class="tool-box"><div>${PROFILE_CHECKS.map(([q], i) => `<label class="check-row"><input type="checkbox" data-pc="${i}"><span>${esc(q)}</span></label>`).join("")}</div><div style="display:flex;gap:18px;align-items:center"><span class="score" data-score>0</span><span class="fine">out of 100</span></div><div data-fixes></div><p class="fine" style="margin:0">A self-check based only on your answers. It doesn't look at your real profile, and the number isn't a rating of your business.</p></div>`;
  if (slug !== "missed-call-math") return `<div class="tool-box"><p class="note" style="margin:0">This tool isn't built yet.</p>${btn("See every free tool", "#/tools", { v: "ink", size: "s" })}</div>`;
  return `<div class="tool-box"><div class="num-grid"><label>Calls you miss in a typical week<input class="field" type="number" min="0" max="500" step="1" inputmode="numeric" placeholder="For example, 5" data-n="calls"></label><label>Out of 10 missed callers, how many would have booked?<input class="field" type="number" min="0" max="10" step="1" inputmode="numeric" placeholder="For example, 3" data-n="rate"></label><label>Average job value ($)<input class="field" type="number" min="0" max="100000" step="1" inputmode="numeric" placeholder="For example, 300" data-n="value"></label><label>Your margin on a job (%, optional)<input class="field" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="For example, 40" data-n="margin" data-opt></label></div><div class="tool-out" data-mc aria-live="polite"></div><div class="mc-range" data-mc-range hidden></div><div class="row">${btn("Copy my numbers", null, { v: "soft", size: "s", attrs: "data-mc-copy hidden" })}</div><p class="fine" style="margin:0">Your numbers, your estimate. This isn't a promise of what any service will do.</p></div>`;
}

// ---------------------------------------------------------------- rule-based drafts (when no AI is available)
// Each one reads what the owner typed. None of them invents facts, offers discounts or promises results.
const REVIEW_TOPICS = [
  [/invoice|bill|price|charg|cost|expensive|quote/, "the bill"],
  [/late|wait|no.?show|never showed|didn.?t show|on time|schedul|appointment/, "the timing"],
  [/call(ed)? back|return(ed)? (my )?call|answer|phone|respond|communicat|text/, "how we kept in touch"],
  [/rude|attitude|unprofessional|disrespect|manner/, "how you were treated"],
  [/mess|clean|damage|dirt|scratch/, "how we left the place"],
  [/still|again|didn.?t fix|not fixed|broke|came back|worse/, "the work itself"],
];
const NEG = /\bnot\b.*\b(happy|good|great)\b|never|didn.?t|no.?show|rude|late|overcharg|expensive|terrible|awful|worst|disappoint|waste|unprofessional|ignored|mess|damage|refund|scam|one star|1 star|still|again|confus|broke|wrong/;
const POS = /great|excellent|amazing|fast|quick|friendly|professional|recommend|thank|on time|helpful|love|awesome|clean|kind|fair|best|five stars|5 stars/;
function ruleReply(review, biz) {
  const r = review.toLowerCase();
  const neg = NEG.test(r); const pos = POS.test(r);
  const topic = (REVIEW_TOPICS.find(([re]) => re.test(r)) || [null, "what happened"])[1];
  const praise = /on time/.test(r) ? "the crew showed up on time" : /recommend/.test(r) ? "you'd recommend us" : /fast|quick/.test(r) ? "the job went quickly" : /friendly|kind|helpful/.test(r) ? "the team was helpful" : "you had a good experience";
  const sign = `\n\n${biz}`;
  if (pos && neg) return `Thank you for taking the time to write this. We're glad ${praise}, and we hear you about ${topic}. We'd like to talk it through, so please reach out to us directly.${sign}`;
  if (neg) return `We're sorry. This isn't the experience we want anyone to have, and we hear you about ${topic}. Please contact us directly so a person can look into it with you.${sign}`;
  if (pos) return `Thank you for the kind words. We're glad ${praise}. We'll pass this on to the team.${sign}`;
  return `Thank you for taking the time to share this. We read every review, and we'd like to hear more, so please reach out to us directly.${sign}`;
}
function ruleBlogIdeas(text) {
  const qs = text.split(/[?\n]+/).map((q) => q.trim().replace(/^[-*\d.)\s]+/, "")).filter((q) => q.length > 3).slice(0, 5);
  const what = (q) => {
    const l = q.toLowerCase();
    if (/^how (long|often)/.test(l)) return "Give a plain range from your real jobs, and the signs it's time.";
    if (/how much|cost|price/.test(l)) return "Explain what changes the price, without promising a number.";
    if (/^(is|are|should|do i need|does)|worth/.test(l)) return "Say plainly when the answer is yes and when it's no.";
    if (/^why/.test(l)) return "List the usual causes, and what an owner can safely check first.";
    if (/^(can|do) you/.test(l)) return "Say what you do, what you don't, and how to ask.";
    return "Answer it the way you would on the phone, with a photo from a real job.";
  };
  // The owner's own questions come first. Starter ideas fill the list to five and say they're starters.
  const ideas = qs.map((q) => [`${q.charAt(0).toUpperCase()}${q.slice(1)}?`, `What to answer: ${what(q)}`]);
  [["What to expect on a first visit", "Walk through a first visit, step by step."], ["Questions to ask before you hire anyone", "Help readers choose well, even if they don't choose you."], ["What we see most this season", "Share what's coming up now, from your own recent jobs."], ["Small checks you can do yourself", "Safe, simple things an owner can look at before calling anyone."], ["When to call a pro, and when it can wait", "Be straight about what can wait and what can't."]]
    .forEach(([t, w]) => { if (ideas.length < 5) ideas.push([t, `A starter idea, not one of your questions: ${w}`]); });
  return ideas.map(([t, w], i) => `${i + 1}. ${t}\n   ${w}`).join("\n\n");
}
function ruleStoryAngles(text, biz) {
  const lines = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 8);
  const pick = (re) => lines.find((s) => re.test(s.toLowerCase()));
  const kinds = [
    [/free|donat|volunteer|charity|school|hospital|class|neighbor|community/, "A good-neighbor story", "Neighborhood news, local TV"],
    [/first|new|only|opened|launch|never been|start/, "A local first", "Business section of the local paper"],
    [/years|anniversar|oldest|since|family|generation|retir/, "A people story", "Newspaper feature, local podcast"],
    [/season|holiday|summer|winter|storm|freeze|heat|spring|fall/, "A timely tip", "Local TV morning show, newsletters"],
  ];
  const used = new Set();
  const angles = kinds.map(([re, label, outlet]) => { const s = pick(re); if (!s || used.has(s)) return null; used.add(s); return [label, s, outlet]; }).filter(Boolean);
  lines.filter((s) => !used.has(s)).forEach((s) => { if (angles.length < 3) angles.push(["Something new at " + biz, s, "Local paper, neighborhood newsletter"]); });
  // Fill to three with ideas to check. They're marked, so nothing reads as a quote of what the owner wrote.
  const told = angles.slice(0, 3).map((x) => [...x, true]);
  [["A timely tip", `What ${biz} wants neighbors to know this season.`, "Local TV morning show, newsletters"], ["A people story", `The person behind ${biz}, and why they started.`, "Newspaper feature, local podcast"], ["A good-neighbor story", `Something ${biz} does for the neighborhood, if it's true.`, "Neighborhood news, local TV"]]
    .filter(([label]) => !told.some(([l]) => l === label)).forEach((x) => { if (told.length < 3) told.push([...x, false]); });
  return told.map(([label, s, outlet, own], i) => `${i + 1}. ${label}\n   ${own ? `From what you wrote: "${s.replace(/\.$/, "")}."` : `An idea to check, not from what you wrote: ${s}`}\n   Who might care: ${outlet}.`).join("\n\n") + "\n\nEvery fact has to be true and checked. Editors decide what runs.";
}

// Tools whose box is the shared "AI draft" layout (input, button, output, note).
const AI_DRAFT_TOOLS = ["blog-ideas", "review-reply", "story-finder"];

// K24: one rule for every tool. What a visitor types stays for this visit while they move around the site
// (the studio, scorecard, quote card and plan keep their own state the same way). Nothing is stored after the tab closes, and nothing is sent.
const toolMemo = Object.create(null);
function memoForm(slug, root) {
  const box = $("[data-pr]", root) || $(".tool-box", root); if (!box) return;
  const fields = $$("input, textarea, select", box);
  const isTick = (el) => el.type === "checkbox" || el.type === "radio";
  const saved = toolMemo[slug];
  if (saved) fields.forEach((el, i) => { if (saved[i] === undefined) return; if (isTick(el)) el.checked = saved[i]; else el.value = saved[i]; });
  const save = () => { toolMemo[slug] = fields.map((el) => (isTick(el) ? el.checked : el.value)); };
  box.addEventListener("input", save); box.addEventListener("change", save);
}

// Returns a cleanup that the router runs on navigation.
function wireTool(slug, root) {
  if (!["agency-scorecard", "quote-card"].includes(slug)) memoForm(slug, root);
  if (slug === "agency-scorecard") return wireScorecard(root) || null;
  if (slug === "quote-card") return wireQuoteCard(root) || null;
  if (slug === "profile-checkup") {
    let touched = false;
    const draw = () => {
      if (!touched) { $("[data-score]", root).textContent = "–"; $("[data-fixes]", root).innerHTML = `<p class="note">Tick what's true for your profile. Your score and fix list build as you go.</p>`; return; }
      const boxes = $$("[data-pc]", root); const score = boxes.filter((b) => b.checked).length * 10;
      $("[data-score]", root).textContent = score;
      const fixes = boxes.filter((b) => !b.checked).map((b) => PROFILE_CHECKS[b.dataset.pc][1]);
      $("[data-fixes]", root).innerHTML = fixes.length ? `<p class="label">Your fix list</p><ul class="ticks">${fixes.map((f) => `<li>${icon("check")}<span>${esc(f)}</span></li>`).join("")}</ul>` : `<p class="note">All ten. Nice work. We'd still check what AI tools say about you.</p>`;
    };
    $$("[data-pc]", root).forEach((b) => b.addEventListener("change", () => { touched = true; draw(); })); touched = $$("[data-pc]", root).some((b) => b.checked); draw(); return;
  }
  if (slug === "missed-call-math") {
    // Whole numbers inside these bounds only. A number outside them is explained, never quietly changed. Margin is optional.
    const BOUNDS = { calls: [500, "missed calls a week, 0 to 500"], rate: [10, "callers who'd book, 0 to 10"], value: [100000, "job value, $0 to $100,000"], margin: [100, "margin, 0 to 100%"] };
    const usd = (x, cents) => x.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
    // 4.33 weeks a month, kept in whole numbers (x 433, / 1000) so nothing drifts. Estimates round to the nearest $10, halves up.
    const monthly = (calls, rate, value) => calls * 433 * rate * value; // dollars x 1,000
    const toTen = (units) => Math.round(units / 10000) * 10;
    let copyText = "";
    const draw = () => {
      const inputs = $$("[data-n]", root); const out = $("[data-mc]", root); const range = $("[data-mc-range]", root); const copy = $("[data-mc-copy]", root);
      const blank = (i) => i.value === "" && !i.validity.badInput;
      const reset = (html) => { out.innerHTML = html; range.hidden = true; copy.hidden = true; };
      if (inputs.some((i) => !i.hasAttribute("data-opt") && blank(i))) { inputs.forEach((i) => i.removeAttribute("aria-invalid")); reset(`<span class="fine">Type your own three numbers to see your estimate.</span>`); return; }
      const v = {}; const bad = [];
      inputs.forEach((i) => {
        const k = i.dataset.n; const x = Number(i.value); const skip = i.hasAttribute("data-opt") && blank(i);
        const good = skip || (i.value !== "" && Number.isInteger(x) && x >= 0 && x <= BOUNDS[k][0]);
        i.setAttribute("aria-invalid", String(!good)); if (good && !skip) v[k] = x; else if (!good) bad.push(BOUNDS[k][1]);
      });
      if (bad.length) { reset(`<span class="fine">Please check ${bad.length > 1 ? "these numbers" : "this number"}. Whole numbers only: ${esc(bad.join("; "))}.</span>`); return; }
      const units = monthly(v.calls, v.rate, v.value); const month = toTen(units);
      const profit = v.margin === undefined ? null : Math.round((units * v.margin) / 1000000) * 10;
      out.innerHTML = `By your numbers, missed calls could be costing about <b>$${usd(month)}</b> a month in jobs that went elsewhere.${profit === null ? "" : ` At a ${v.margin}% margin, that's about <b>$${usd(profit)}</b> a month in profit.`}<br><small class="fine">How we got it: ${v.calls} missed calls a week × 4.33 weeks × ${v.rate} in 10 who'd book × $${usd(v.value)} a job comes to $${usd(units / 1000, true)}, rounded to the nearest $10. Modeled from your numbers, not a measured result.</small>`;
      // Sensitivity: one fewer and one more caller in ten who'd book. Nothing else changes.
      const rows = [...new Set([v.rate - 1, v.rate, v.rate + 1])].filter((r) => r >= 0 && r <= 10).map((r) => [r, toTen(monthly(v.calls, r, v.value))]);
      const top = Math.max(1, ...rows.map(([, x]) => x));
      range.innerHTML = `<p class="label">If more or fewer had booked</p>${rows.map(([r, x]) => `<div class="mc-bar${r === v.rate ? " on" : ""}"><span>${r} in 10</span><i style="--w:${(x / top).toFixed(3)}" aria-hidden="true"></i><b>$${usd(x)}</b></div>`).join("")}<p class="fine" style="margin:0">Same calls and job value. Only the booking rate changes.</p>`;
      range.hidden = false; copy.hidden = false;
      copyText = [`Missed-call math · ${BRAND.name} · modeled ${new Date().toLocaleDateString("en-US", { dateStyle: "medium" })}`, "Modeled from your own numbers. Not a measured result, and not a promise of what any service will do.", "",
        `Missed calls a week: ${v.calls}`, `Out of 10 missed callers, would have booked: ${v.rate}`, `Average job value: $${usd(v.value)}`, ...(profit === null ? [] : [`Margin on a job: ${v.margin}%`]), "",
        `${v.calls} x 4.33 weeks x ${v.rate}/10 x $${usd(v.value)} = $${usd(units / 1000, true)} a month`, `Estimate: about $${usd(month)} a month, rounded to the nearest $10`, ...(profit === null ? [] : [`Profit at ${v.margin}%: about $${usd(profit)} a month`]), "",
        ...rows.map(([r, x]) => `If ${r} in 10 had booked: about $${usd(x)} a month`)].join("\n");
    };
    $("[data-mc-copy]", root).addEventListener("click", async (e) => {
      const label = e.currentTarget.querySelector("span");
      try { await navigator.clipboard.writeText(copyText); label.textContent = "Copied"; } catch { label.textContent = "Copying isn't allowed here"; }
      setTimeout(() => { label.textContent = "Copy my numbers"; }, 2200);
    });
    $$("[data-n]", root).forEach((i) => i.addEventListener("input", draw)); draw(); return;
  }
  if (slug === "lead-leak-check") {
    let touched = false;
    const draw = () => {
      if (!touched) { $("[data-lk-score]", root).textContent = "–"; $("[data-lk-fixes]", root).innerHTML = `<p class="note">Tick each one that's true for your business. Where leads slip away shows up as you go.</p>`; return; }
      const boxes = $$("[data-lk]", root); const open = boxes.filter((b) => !b.checked);
      $("[data-lk-score]", root).textContent = open.length;
      $("[data-lk-fixes]", root).innerHTML = open.length
        ? `<p class="label">Where leads may be slipping away</p><ul class="ticks">${open.map((b) => { const [, fix, prod] = LEAK_CHECKS[b.dataset.lk]; return `<li>${icon("check")}<span>${esc(fix)} <a href="#/products/${prod}">${esc(PRD[prod].name)}</a></span></li>`; }).join("")}</ul>`
        : `<p class="note">No obvious leaks. We'd still look at your numbers together.</p>`;
    };
    $$("[data-lk]", root).forEach((b) => b.addEventListener("change", () => { touched = true; draw(); })); touched = $$("[data-lk]", root).some((b) => b.checked); draw(); return;
  }
  if (slug === "press-room") return wirePressRoom(root);
  if (!AI_DRAFT_TOOLS.includes(slug)) return null;
  const out = $("[data-t-out]", root); const note = $("[data-t-note]", root); let ctl = null;
  const empty = out.textContent;
  const copy = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-ink btn-s tool-copy", hidden: true, innerHTML: `<span>Copy the draft</span><span class="tile">${icon("check")}</span>` });
  out.after(copy);
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(out.textContent); copy.firstChild.textContent = "Copied"; }
    catch { getSelection().selectAllChildren(out); copy.firstChild.textContent = "Selected: press Ctrl+C"; }
    setTimeout(() => { copy.firstChild.textContent = "Copy the draft"; }, 2200);
  });
  new MutationObserver(() => { copy.hidden = !out.textContent.trim() || out.textContent === empty || /first\.$|^Thinking/.test(out.textContent); }).observe(out, { childList: true, characterData: true, subtree: true });
  $("[data-t-go]", root).addEventListener("click", async () => {
    const biz = $("[data-t-biz]", root).value.trim() || "our business"; const txt = $("[data-t-in]", root).value.trim();
    if (!txt) { out.textContent = slug === "review-reply" ? "Paste a review first." : slug === "blog-ideas" ? "Add a few questions customers ask first." : "Tell us a little about what's new first."; return; }
    const prompt = slug === "review-reply"
      ? `Write a short, warm public reply (under 80 words) from the owner of "${biz}" to this customer review. Thank them, respond to any specific complaint honestly without arguing, invite them to reach out directly if there's a problem, and never offer discounts or gifts in exchange for reviews. Don't invent facts or names. Reply with only the reply text.\n\nReview:\n${txt}`
      : slug === "blog-ideas"
        ? `Suggest five helpful blog post ideas for "${biz}", built only from these real customer questions. For each: a plain title a customer would search for, and one sentence on what the post should answer. Don't invent prices, statistics, awards or guarantees. Plain text, numbered 1-5.\n\nCustomer questions:\n${txt}`
        : `Suggest three true local news story angles for "${biz}" based only on these facts. For each: a short headline, one sentence on why a local reporter might care, and which kind of outlet fits (local TV, newspaper, trade press, podcast). Don't invent numbers, awards or quotes. Plain text, numbered 1-3.\n\nFacts:\n${txt}`;
    const smp = await getSample();
    if (!smp) {
      out.textContent = slug === "review-reply" ? ruleReply(txt, biz) : slug === "blog-ideas" ? ruleBlogIdeas(txt) : ruleStoryAngles(txt, biz);
      note.textContent = "Our AI isn't available in this view, so this draft comes from simple rules that read what you typed. Check every word."; return;
    }
    ctl?.abort(); ctl = new AbortController(); out.textContent = "Thinking...";
    try { await smp(prompt, { signal: ctl.signal, modelTier: "quick", cache: false, onText: ({ text }) => { out.textContent = text; } }); note.textContent = "AI draft. Check every word before you use it."; }
    catch (e) { if (e?.name !== "AbortError") { out.textContent = e?.code === "rate_limited" ? "Our AI is busy. Try again in a minute." : "The AI couldn't write this right now."; } }
  });
  return () => ctl?.abort();
}

// PR campaign room: everything rebuilds from the inputs on each change. Approval unlocks only when every fact is checked.
function wirePressRoom(root) {
  const box = $("[data-pr]", root); let moment = PR_MOMENTS[0]; let approved = false; let ctl = null;
  const biz = () => $("[data-pr-biz]", box).value.trim() || "Example Plumbing Co.";
  const news = () => $("[data-pr-news]", box).value.trim();
  const factsDone = () => $$("[data-pr-fact]", box).filter((b) => b.checked).length;
  const draw = () => {
    $("[data-pr-angles]", box).innerHTML = moment.angles.map((a, i) => `<li${i === 0 ? ' class="pick"' : ""}>${esc(a)}${i === 0 ? ' <span class="tag tag-built">Lead angle</span>' : ""}</li>`).join("");
    const kitChecked = new Set($$("[data-pr-kitbox]:checked", box).map((b) => b.value));
    $("[data-pr-kit]", box).innerHTML = moment.kit.map((k) => `<label class="check-row"><input type="checkbox" data-pr-kitbox value="${esc(k)}"${kitChecked.has(k) ? " checked" : ""}><span>${esc(k)}</span></label>`).join("");
    const n = factsDone();
    $("[data-pr-fcount]", box).textContent = `${n} of ${PR_FACTS.length} facts checked`;
    $("[data-pr-pitch]", box).textContent = `Subject: ${moment.angles[0]}: ${biz()}\n\nHi [reporter's name],\n\n${news() || "[What's true and new, in two sentences.]"}\n\nWhy it might matter to your readers: ${moment.angles[0].toLowerCase()}.\n\nI can share photos, a fact sheet and time with the owner.\n\nThanks,\n[Name]\n[Approved email]`;
    const approve = $("[data-pr-approve]", box); const state = $("[data-pr-state]", box);
    const ready = n === PR_FACTS.length;
    approve.disabled = !ready || approved;
    state.textContent = approved ? "Approved for the demo. In real life, Amy sends it personally. Nothing is sent from this page." : ready ? "Ready for your OK." : `Check all ${PR_FACTS.length} facts first.`;
  };
  $$("[data-pr-m] button", box).forEach((b) => b.addEventListener("click", () => {
    moment = PR_MOMENTS.find((m) => m.key === b.dataset.v); approved = false;
    $$("[data-pr-m] button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("[data-t-out]", box).hidden = true; draw();
  }));
  box.addEventListener("input", (e) => { if (e.target.matches("[data-pr-biz], [data-pr-news]")) { approved = false; draw(); } });
  box.addEventListener("change", (e) => { if (e.target.matches("[data-pr-fact]")) { approved = false; draw(); } });
  $("[data-pr-approve]", box).addEventListener("click", () => { if (factsDone() === PR_FACTS.length) { approved = true; draw(); } });
  $("[data-t-go]", box).addEventListener("click", async () => {
    const out = $("[data-t-out]", box); const note = $("[data-t-note]", box); out.hidden = false;
    if (!news()) { out.textContent = "Tell us what's true and new first."; return; }
    const smp = await getSample();
    if (!smp) { out.textContent = "Our AI isn't available in this view. The three angles above are our templates for this kind of moment."; return; }
    ctl?.abort(); ctl = new AbortController(); out.textContent = "Thinking...";
    try {
      await smp(`Suggest three true local news angles for "${biz()}" for a ${moment.label.toLowerCase()}, based only on these facts. For each: a short headline and one sentence on why a local reporter might care. Don't invent numbers, awards, quotes or outlets. Plain text, numbered 1-3.\n\nFacts:\n${news()}`, { signal: ctl.signal, modelTier: "quick", cache: false, onText: ({ text }) => { out.textContent = text; } });
      note.textContent = "AI draft. A person picks one and checks every fact.";
    } catch (e) { if (e?.name !== "AbortError") out.textContent = e?.code === "rate_limited" ? "Our AI is busy. Try again in a minute." : "The AI couldn't write this right now."; }
  });
  draw();
  return () => ctl?.abort();
}

// ---------------------------------------------------------------- see it work (the lab)
PAGES["see-it-work"] = () => {
  const demos = [
    { tag: "Staged sample", title: "Hear a 9 p.m. call", body: "A scripted after-hours call. The AI says it's an AI, takes the details, and a person calls back.", mock: mocks.rec(), action: btn("Play the sample", null, { v: "neon", attrs: "data-open-call" }) },
    { tag: "Interactive example", title: "PR campaign room", body: "Pick a moment, check the facts, see angles, a press kit and a pitch draft come together.", mock: mocks.kit(), action: btn("Open the room", "#/tools/press-room", { v: "ink" }) },
    { tag: "Rule-based", title: "Build my plan", body: "Four quick questions. A draft plan with who does what, before you give us any details.", mock: mocks.brief("Your business"), action: btn("Build my plan", "#/start", { v: "ink" }) },
    { tag: "Working demo", title: "Chat with our AI", body: "Our own website assistant. It says it's an AI and never quotes a price.", mock: mocks.chat(), action: btn("Start a chat", null, { v: "ink", attrs: "data-open-chat" }) },
    { tag: "Rule-based", title: "Lead-leak check", body: "Eight questions that show where calls, forms and quotes slip away.", mock: mocks.audit(), action: btn("Run the check", "#/tools/lead-leak-check", { v: "ink" }) },
    { tag: "On request", title: "Mystery shop", body: "With your OK, a person on our team contacts your business like a customer would, then reports what happened.", mock: mocks.calls(), action: btn("How it works", "#/mystery-shop", { v: "ink" }) },
    { tag: "Staged sample", title: "Austin at 9 p.m., step by step", body: "One customer from search to review, from three points of view, plus a call lab of ten hard moments.", mock: mocks.notify(), action: btn("Follow the night", "#/nine-pm", { v: "ink" }) },
    FILM_URL
      ? { tag: "Built", title: "Austin at 9 p.m., in 3D", body: "A scroll-driven film we built to show what a website can feel like.", mock: mocks.video(), action: btn("Open the 3D film", FILM_URL, { v: "ink", attrs: FILM_EXT }) }
      : { tag: "Interactive example", title: "Which sign made the phone ring?", body: "Filter a sample week of calls by source and see which ones got answered.", mock: mocks.dash(), action: btn("Try call capture", "#/products/call-capture", { v: "ink" }) },
  ];
  return {
    title: "See it work",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">See it work <span class="hl">before you buy anything</span></h1><p class="lead">Call a live AI phone line, open three live websites, follow a customer through everything we build, or build a draft plan. Every demo says exactly what it is.</p>
      <ul class="truth">${[["Interactive example", "Works on this page with sample data."], ["Staged sample", "Scripted. Not a real call or customer."], ["Rule-based", "Simple rules, no AI pretending."], ["Working demo", "Uses AI when our live assistant is on, and says so when it's off."], ["Client work", "Real, shown only with permission."]].map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join("")}</ul></div></section>
    ${liveSection(LIVE_WORK, { title: `Real work you can try <span class="hl">right now</span>`, lead: "A live AI phone line you can call and test yourself, and three live websites we built or brought back. Open them and look around." })}
    ${signalBlock()}
    <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Try one</span><h2 class="d-m">${demos.length} demos, honestly labelled</h2></div>
      <div class="labs labs-4">${demos.map((d) => `<article class="lab rv"><div class="lab-media" aria-hidden="true"><span class="dotgrid"></span>${d.mock}</div><div class="lab-body"><span class="tag ${/Working|Built/.test(d.tag) ? "tag-live" : "tag-built"}" style="align-self:flex-start">${esc(d.tag)}</span><h3>${esc(d.title)}</h3><p>${esc(d.body)}</p>${d.action}</div></article>`).join("")}</div></div></section>
    ${ctaBlock()}`,
    mount: (root) => wireSignal(root),
  };
};

// ---------------------------------------------------------------- policy pages (v21d)
// Plain-words pages: a dated draft note, the short version as cards, then the detail. Counsel writes the final terms.
const POLICY_DATE = "30 November 2026";
const policyMeta = () => `<div class="pv-meta">${statusTag("Plain-words draft")}<span class="tag">${icon("calendar")} Updated ${POLICY_DATE}</span><span class="tag">${icon("shield")} Counsel reviews before launch</span></div>`;
const policyCards = (pill, title, cards) => `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">${esc(pill)}</span><h2 class="d-m">${title}</h2></div>
  <div class="pv-cards">${cards.map(([ic, t, dd]) => `<article class="pv-card rv"><span class="ic">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(dd)}</p></article>`).join("")}</div></div></section>`;
const policyList = (items, mark = "check") => `<ul class="ticks">${items.map((t) => `<li>${icon(mark)}<span>${esc(t)}</span></li>`).join("")}</ul>`;
const policyNext = (title, body) => `<section class="sec panel p-ink"><div class="wrap pv-next rv"><div><span class="pill">A person answers</span><h2 class="d-m" style="color:#fff;margin-top:14px">${title}</h2><p class="lead">${esc(body)}</p></div><div class="row">${btn("Ask a person", "#/contact", { v: "neon", size: "l" })}${btn("Trust center", "#/trust", { v: "ghost", size: "l", tile: false })}</div></div></section>`;

PAGES.privacy = () => ({
  title: "Privacy",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/trust">${icon("back")}Trust center</a><h1 class="d-xl">Privacy, <span class="hl">in plain words</span></h1><p class="lead">What this site does with what you type, where it goes, and how long it stays. No legal fog.</p>${policyMeta()}</div></section>
  ${policyCards("The short version", `Four things <span class="hl">to know</span>`, [
    ["search", "What we collect", "Only what you type into a form or the chat, plus the basic request logs every web host keeps."],
    ["x", "What we never do", "We don't sell your data, use ad trackers or put you on a mailing list you didn't ask for."],
    ["users", "Who sees it", "Amy and Pavan, when you send us something. What you type into the free tools stays in your browser."],
    ["mail", "Ask or delete", "Ask what we have about you, or ask us to delete it. A person replies."],
  ])}
  <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Where it goes</span><h2 class="d-m">Every place this site <span class="hl">touches your data</span></h2></div>
    <div class="pv-table rv"><table><thead><tr><th scope="col">Where on the site</th><th scope="col">What happens</th><th scope="col">Where it goes</th><th scope="col">How long</th></tr></thead><tbody>${[
      ["Any page", "The host records each page request (IP address, browser, time), as every web host does.", SITE_HOST, "As the host's own policy sets"],
      ["Fonts", "Your browser loads our fonts from Google Fonts, which sees your IP address.", "Google", "As Google's own policy sets"],
      ["Motion setting", "If you switch motion off, that choice is saved.", "Your browser only", "Until you clear it"],
      ["Free tools and Build my plan", "What you type stays in this tab while you move around the site.", "Your browser only", "Gone when you close the tab"],
      ["AI tools and the chat", "This site has no live AI right now. The tools use simple rules inside your browser, and the chat gives set answers.", "Your browser only", "Gone when you close the tab"],
      ["Send my plan and Contact", "When the forms are switched on, your name, how to reach you and your message are emailed to the agency inbox. Until then, nothing is sent, and the page says so. The site itself stores nothing.", "Resend (our email provider), then the agency inbox", "In the inbox until deleted. Ask us to delete it any time."],
      ["Downloads", "Saved plans and quote cards are made in your browser.", "Your device", "Yours to keep"],
    ].map(([w, h, g, l]) => `<tr><th scope="row" data-label="Where">${esc(w)}</th><td data-label="What happens">${esc(h)}</td><td data-label="Where it goes">${esc(g)}</td><td data-label="How long">${esc(l)}</td></tr>`).join("")}</tbody></table></div></div></section>
  <section class="sec"><div class="wrap pv-two">
    <div class="pv-box rv"><span class="ic">${icon("phone")}</span><h2 class="h-s">If you called a business that uses our AI phone line</h2>${policyList(["The call starts by saying it's an AI, and that the call is recorded.", "The recording and transcript belong to that business, and its own privacy policy applies.", "With that business's OK, we review transcripts each month to fix wrong answers.", "Our AI never calls or texts anyone first."])}</div>
    <div class="pv-box pv-wont rv"><span class="ic">${icon("x")}</span><h2 class="h-s">What we never do</h2>${policyList(["Sell or rent your information.", "Use ad trackers or sell to data brokers.", "Add you to a mailing list you didn't ask for.", "Ask for, or share, anyone's passwords.", "Record a call without telling the caller first."], "x")}</div>
  </div><div class="wrap"><p class="fine" style="margin-top:18px">Privacy questions go through the contact page, and a person answers. Changes to this page: ${POLICY_DATE}, first plain-words draft. A full privacy policy will be written with counsel before launch; until then, this page is a summary, not a contract.</p></div></section>
  ${policyNext("Questions about your data?", "Ask what we have, ask us to fix it, or ask us to delete it. A person reads every message.")}`,
});

PAGES.terms = () => ({
  title: "Terms",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/trust">${icon("back")}Trust center</a><h1 class="d-xl">Terms, <span class="hl">in plain words</span></h1><p class="lead">The promises behind every project, in eight lines. The full agreement is written with counsel, and every project starts with one, in writing.</p>${policyMeta()}</div></section>
  ${policyCards("The short version", `Eight things <span class="hl">we'll put in writing</span>`, [
    ["x", "No offers on this site", "Nothing here is an offer, a quote or a promise of results."],
    ["check", "Prices in writing", "Amy sets every price after a first conversation, in writing, before any work starts."],
    ["home", "You own it", "Your website, domain, words and accounts stay in your name."],
    ["shield", "Drafts only", "Nothing goes out in your name without your OK."],
    ["spark", "AI says it's AI", "Every AI we build says it's an AI, at the start of every call and chat."],
    ["search", "No promised results", "Nobody can promise rankings, AI answers or press coverage, so we don't."],
    ["layers", "Free tools make drafts", "Check every fact before you use what a free tool writes."],
    ["star", "Real reviews only", "Quote cards use real reviews, shared with the customer's OK."],
  ])}
  <section class="sec panel p-mist"><div class="wrap pv-two">
    <div class="pv-box rv"><span class="ic">${icon("layers")}</span><h2 class="h-s">What the written agreement will cover</h2>${policyList(["What we build, and what you'll see when", "The price and how it's paid, set by Amy", "What we need from you, and by when", "Who owns what, and how we hand it over", "What access we need, and how you remove it", "Changes, pausing and cancelling", "Care after launch, month to month", "Limits of liability [with counsel]"])}</div>
    <div class="pv-box rv"><span class="ic">${icon("check")}</span><h2 class="h-s">Before you sign anything</h2><p>Run the agency scorecard. It's twelve questions to ask any agency, us included, and every answer should end up in writing.</p><div class="row">${btn("Open the scorecard", "#/tools/agency-scorecard", { v: "ink" })}</div></div>
  </div><div class="wrap"><p class="fine" style="margin-top:18px">This page is a plain-words summary, not a contract. Real terms will be written with counsel before launch.</p></div></section>
  ${policyNext("Want it in writing?", "Tell us what's going on. Amy sends a written plan with the price on it before anything starts.")}`,
});

PAGES.accessibility = () => ({
  title: "Accessibility",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/trust">${icon("back")}Trust center</a><h1 class="d-xl">Accessibility, <span class="hl">honestly</span></h1><p class="lead">We aim for WCAG 2.2 AA. We test what we can, we list what we haven't done yet, and we don't claim full conformance until an outside audit says so.</p>${policyMeta()}</div></section>
  ${policyCards("What we've tested", `Checked on <span class="hl">every release</span>`, [
    ["arrow", "Keyboard only", "Menus, dialogs, forms and tools work without a mouse."],
    ["search", "Zoom", "Pages hold together when you zoom in."],
    ["pause", "Reduced motion", "Motion stops when your device asks, or when you use the switch in the footer."],
    ["phone", "Phone widths", "Every page is checked at phone width, down to 390 pixels."],
  ])}
  <section class="sec panel p-mist"><div class="wrap pv-two">
    <div class="pv-box rv"><span class="ic">${icon("check")}</span><h2 class="h-s">Built in</h2>${policyList(["Sample screens are read out as one described image, not a jumble of parts.", "A switch in the footer turns motion off and remembers it.", "Every demo is labelled for what it is: sample, staged, rule-based or live.", "Forms say what's required and point to what's missing."])}</div>
    <div class="pv-box pv-wont rv"><span class="ic">${icon("x")}</span><h2 class="h-s">Not done yet</h2>${policyList(["A full screen-reader pass, planned before launch.", "An outside audit.", "Sites we link to belong to their owners, and we can't vouch for them."], "x")}</div>
  </div></section>
  ${policyNext("Something doesn't work for you?", "Tell us what happened and where. A person reads it and replies [reply time set before launch].")}`,
});

// ---------------------------------------------------------------- resources: glossary, use cases, mystery shop, sitemap
PAGES.glossary = (parts) => ({
  title: "Plain-words glossary", anchor: parts[1] ? `g-${parts[1]}` : null,
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Tech words, <span class="hl">in plain words</span></h1><p class="lead">The terms people throw around when they sell you software, explained the way we'd explain them across a table. Each one links to where it shows up in our work.</p>
    <nav class="gl-jump" aria-label="Jump to a term">${GLOSSARY.map((g) => `<a href="#/glossary/${g.slug}">${esc(g.term)}</a>`).join("")}</nav></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap"><dl class="gl">${GLOSSARY.map((g) => `<div class="gl-row rv" id="g-${g.slug}"><dt>${esc(g.term)}</dt><dd><p>${esc(g.def)}</p><a class="link-arrow" href="#/products/${g.product}">${esc(PRD[g.product].name)}<span class="chip-a">${icon("arrow")}</span></a></dd></div>`).join("")}</dl></div></section>
  ${ctaBlock()}`,
});

PAGES["use-cases"] = () => ({
  title: "Use cases",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Use cases, <span class="hl">by the problem</span></h1><p class="lead">Real problems local owners have, and what we'd build for each, across ${INDUSTRIES.length} trades. Every one is a pattern, not a client story: client work lives on the Our work page.</p><div class="row">${btn("Follow a customer", "#/see-it-work", { v: "neon", size: "l" })}${btn("Build my plan", "#/start", { v: "ink", size: "l" })}</div></div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap"><div class="uc-tabs" role="tablist" aria-label="Pick a trade">${INDUSTRIES.map((i, k) => `<button type="button" role="tab" class="uc-tab" id="uct-${i.slug}" aria-selected="${k === 0}" aria-controls="uc-panel" tabindex="${k === 0 ? 0 : -1}" data-uc="${k}">${icon(i.icon)}${esc(i.name)}</button>`).join("")}</div>
    <div class="uc-panel" id="uc-panel" role="tabpanel" data-uc-panel></div></div></section>
  <section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Before and after</span><h2 class="d-m" style="color:#fff">What changes, trade by trade</h2></div>
    <div class="uc-list">${INDUSTRIES.map((ind) => `<a class="uc rv" href="#/industries/${ind.slug}"><span class="uc-ph" aria-hidden="true">${photo(ind.photo, { sizes: "(max-width: 640px) 100vw, 33vw", decor: true })}</span><span class="ic">${icon(ind.icon)}</span><b>${esc(ind.name)}</b><ul>${ind.pains.slice(0, 2).map(([without, withUs]) => `<li><s>${esc(without)}</s><span>${esc(withUs)}</span></li>`).join("")}</ul><span class="link-arrow">See ${esc(ind.hi)}<span class="chip-a">${icon("arrow")}</span></span></a>`).join("")}</div></div></section>
  ${ctaBlock()}`,
  mount: (root) => wireUseCases(root),
});

PAGES["mystery-shop"] = () => ({
  title: "Mystery shop",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/see-it-work">${icon("back")}See it work</a><span class="tag tag-progress">On request</span><h1 class="d-xl">A mystery shop, <span class="hl">done by a person</span></h1><p class="lead">With your OK, someone on our team contacts your business the way a customer would: a call, a form, a text you'd normally get. Then we tell you plainly what happened and what we'd fix first.</p><div class="row">${btn("Ask for a mystery shop", "#/contact", { v: "neon", size: "l" })}${btn("Run the lead-leak check", "#/tools/lead-leak-check", { v: "ink", size: "l" })}</div></div></section>
  <section class="sec"><div class="wrap"><h2 class="sr">How a mystery shop works</h2><div class="steps steps-3">${[["You say yes first", "We only mystery-shop a business whose owner has asked us to."], ["A person reaches out", "Not an AI. We take notes and don't record anyone."], ["You get a one-page report", "How fast you answered, what the customer heard, and the first three fixes."]].map(([t, d], i) => `<div class="step rv"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
  <p class="fine" style="margin-top:14px">Amy sets the price, if any, after a first conversation.</p></div></section>
  <section class="sec panel p-mist"><div class="wrap ms-grid">
    <div><div class="head rv"><span class="pill" style="justify-self:start">What we test</span><h2 class="d-m">Four ways a customer <span class="hl">reaches you</span></h2></div>
      <div class="pv-cards pv-cards-2">${[["phone", "A call in business hours", "How long it rang, who answered, and whether the caller got what they needed."], ["bolt", "A call after hours", "What the caller hears: voicemail, an AI that says it's an AI, or nothing."], ["layers", "Your website form", "How long until a reply, and whether the reply answered the question."], ["chat", "A text", "Whether anyone replies, and how fast."]].map(([ic, t, dd]) => `<article class="pv-card rv"><span class="ic">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(dd)}</p></article>`).join("")}</div></div>
    <figure class="ms-report rv" role="img" aria-label="Sample screen: a one-page mystery shop report"><div class="mock mkit" aria-hidden="true">${mkH("Mystery shop report", "Sample")}<b class="mk-title">Example Plumbing Co.</b>${mkR("Call, 2:10 p.m.", mkT("Answered", "ok"), "Rang five times")}${mkR("Call, 8:40 p.m.", mkT("Voicemail", "hot"), "Full mailbox")}${mkR("Website form", mkT("Next morning", "wait"), "Answered the question")}${mkR("Text", mkT("No reply", "hot"))}<b class="mk-title">Fix first</b><ul class="mk-ul"><li>Empty the voicemail box</li><li>Answer after-hours calls</li><li>Reply to texts the same day</li></ul></div><figcaption>A sample report. Yours shows what really happened.</figcaption></figure>
  </div></section>
  <section class="sec"><div class="wrap pv-two">
    <div class="pv-box pv-wont rv"><span class="ic">${icon("x")}</span><h2 class="h-s">What we won't do</h2>${policyList(["Shop any business whose owner hasn't asked us to.", "Use an AI to pose as a customer.", "Record anyone.", "Leave a review, or post about what we found."], "x")}</div>
    <div class="pv-box rv"><span class="ic">${icon("check")}</span><h2 class="h-s">What you get</h2>${policyList(["A one-page report in plain words.", "The first three fixes, in order.", "A short call to walk through it, if you want one."])}<div class="row">${btn("Ask for a mystery shop", "#/contact", { v: "neon" })}</div></div>
  </div></section>
  ${ctaBlock()}`,
});

PAGES.sitemap = () => {
  const grp = (title, links) => `<div class="sm-col rv"><h2 class="h-xs">${esc(title)}</h2><ul>${links.map(([t, h, ext]) => `<li><a href="${h}" ${ext ? EXT : ""}>${esc(t)}</a></li>`).join("")}</ul></div>`;
  return {
    title: "Sitemap",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-l">Every page on this site</h1></div></section>
    <section class="sec" style="padding-top:20px"><div class="wrap sm">
      ${grp("Pages", SITE_PAGES.filter(([, h]) => h !== "#/sitemap" && !h.includes("/lab")).map(([t, h]) => [t, h]))}
      ${grp("Services", SERVICES.map((s) => [s.name, `#/services/${s.slug}`]))}
      ${PILLARS.map((pl) => grp(pl.name, productsOf(pl.slug).map((p) => [p.name, `#/products/${p.slug}`]))).join("")}
      ${grp("Who we help", INDUSTRIES.map((i) => [i.name, `#/industries/${i.slug}`]))}
      ${grp("Our work", WORK.map((w) => [w.title, `#/work/${w.slug}`]))}
      ${grp("Free tools", TOOLS.map((t) => [t.name, `#/tools/${t.slug}`]))}
      ${grp("Guides", GUIDES.map((g) => [g.title, `#/guides/${g.slug}`]))}

    </div></section>
    ${ctaBlock()}`,
  };
};

PAGES["ai-promise"] = () => ({
  title: "Our AI promise",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/trust">${icon("back")}Trust center</a><h1 class="d-xl">Our AI <span class="hl">promise</span></h1><p class="lead">The rules every AI we build follows, for every client. They're in your written plan, and you can hold us to every one.</p></div></section>
  <section class="sec"><div class="wrap"><h2 class="sr">The rules</h2><div class="ap-cards">${[["spark", "It says it's an AI", "At the start of every call and chat."], ["volume", "It says when a call is recorded", "Before anything else is said."], ["x", "It never calls or texts first", "It only answers people who reached out."], ["shield", "It writes drafts", "Anything for your customers waits for a person's OK."], ["check", "It doesn't make things up", "No invented prices, promises or facts. Not sure? It hands off to a person."], ["phone", "It points to 911", "In an emergency, it tells people to call 911."], ["calendar", "We check it every month", "We read what it says and fix what's wrong."], ["users", "Not for health offices", "We don't offer our AI phone line to medical, dental or therapy offices."]].map(([ic, t, dd], i) => `<article class="ap-card rv"><span class="ic">${icon(ic)}</span><small>${pad2(i + 1)}</small><h3>${esc(t)}</h3><p>${esc(dd)}</p></article>`).join("")}</div></div></section>
  <section class="sec tr-hear-sec"><div class="wrap"><div class="tr-hear rv">
    <div><span class="pill" style="justify-self:start">Hear it for yourself</span><h2 class="d-m" style="color:#fff">The first thing every call hears</h2><p class="lead">Your business's name goes where the example is, and you approve the words.</p><div class="row">${btn("Play the sample call", null, { v: "neon", attrs: "data-open-call" })}${btn("See the Front Desk service", "#/services/front-desk", { v: "ghost", tile: false })}</div></div>
    <figure class="tr-line"><span class="tr-badge">${icon("phone")} Sample greeting</span><blockquote>“Thanks for calling Example Plumbing Co. I'm the after-hours AI assistant, and this call is recorded. How can I help?”</blockquote><figcaption>A sample. Not a real business or caller.</figcaption></figure>
  </div></div></section>
  <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">When it isn't sure</span><h2 class="d-m">A person makes <span class="hl">every promise</span></h2></div>
    <ol class="ap-flow">${[["phone", "Someone calls", "After hours, or while you're on a job."], ["spark", "It says it's an AI", "And that the call is recorded."], ["chat", "It takes the details", "Name, what's going on, where, and a good time."], ["mail", "Your team gets a summary", "With the recording and transcript."], ["users", "A person calls back", "And makes every promise."]].map(([ic, t, dd], i) => `<li class="rv"><span class="ic">${icon(ic)}</span><small>0${i + 1}</small><b>${esc(t)}</b><span>${esc(dd)}</span></li>`).join("")}</ol></div></section>
  <section class="sec"><div class="wrap pv-two">
    <div class="pv-box pv-wont rv"><span class="ic">${icon("x")}</span><h2 class="h-s">Lines it won't cross</h2>${policyList(PRODUCT_DEEP["ai-phone"].wont, "x")}</div>
    <div class="pv-box rv"><span class="ic">${icon("calendar")}</span><h2 class="h-s">How we keep it honest</h2><p>Every month we read what it said, fix wrong answers and show you what changed.</p>${mocks.care()}</div>
  </div></section>
  ${ctaBlock()}`,
});

PAGES["404"] = () => ({ title: "Not found", dark: true, html: `<section class="panel p-photo page-hero nf-hero"><div class="bg">${photo("austin-night", { decor: true, eager: true })}</div><div class="wrap"><span class="pill pill-glass" style="justify-self:start">${icon("search")} Page not found</span><h1 class="d-xl" style="color:#fff">That page <span class="neon-word">wandered off.</span></h1><p class="lead">The link may be old, or a letter got lost. Search the site, ask our AI, or start from one of these.</p><div class="row">${btn("Search the site", null, { v: "neon", size: "l", attrs: "data-open-search" })}${btn("Ask our AI", null, { v: "ghost", size: "l", tile: false, attrs: "data-open-chat" })}</div>
    <div class="nf-links">${[["home", "Home", "#/"], ["layers", "Services", "#/services"], ["users", "Who we help", "#/industries"], ["star", "Our work", "#/work"], ["play", "See it work", "#/see-it-work"], ["spark", "Build my plan", "#/start"]].map(([ic, t, h]) => `<a href="${h}"><span class="ic">${icon(ic)}</span>${esc(t)}</a>`).join("")}</div></div></section>` });

// ---------------------------------------------------------------- v14: problem picker, product wall, depth blocks
function problemBlock() {
  return `<section class="sec pb-sec" aria-labelledby="pb-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Start with the problem</span><h2 class="d-m" id="pb-h">What's bugging you <span class="hl">this week?</span></h2></div><p class="lead">Pick the one that sounds like you. Each opens the fix: how it works, who does what, and the rule it never breaks.</p></div>
    <div class="pb-grid">${PROBLEMS.map((x) => { const p = PRD[x.fix]; return `<a class="pb pb-ph rv" href="#/products/${p.slug}"><span class="pb-bg" aria-hidden="true">${photo(PROBLEM_PHOTO[x.fix] || PRODUCT_PHOTO[x.fix] || "owner-store", { sizes: "(max-width: 640px) 100vw, (max-width: 1100px) 33vw, 25vw", decor: true })}</span><span class="pb-q">${esc(x.q)}</span><span class="pb-fix"><span class="ic">${icon(p.icon)}</span><span><small>The fix</small><b>${esc(p.name)}</b></span><span class="go" aria-hidden="true">${icon("arrow")}</span></span></a>`; }).join("")}</div>
  </div></section>`;
}

// Two rows of every product's sample screen, drifting in opposite directions. The second copy of each row is decorative.

// What usually comes next after each kind of work.
const NEXT_PILLAR = { story: "visibility", visibility: "web", web: "ai", ai: "systems", systems: "ai" };
// A product's own "what we need from you", on a mist panel so the page doesn't run paper into paper.
function needsBlock(p) {
  const needs = PRODUCT_MORE[p.slug]?.needs;
  if (!needs) return depthBlock(PIL[p.pillar]);
  return `<section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Before we start</span><h2 class="d-m">What we need <span class="hl">from you</span></h2></div>
    <ol class="nd-list">${needs.map((t, i) => `<li class="rv"><span class="n">${pad2(i + 1)}</span><span>${esc(t)}</span></li>`).join("")}</ol></div></section>`;
}
function depthBlock(pl) {
  const d = PILLAR_DEPTH[pl.slug]; if (!d) return "";
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Before we start</span><h2 class="d-m">What we need. <span class="hl">What we won't do.</span></h2></div>
    <div class="nw">
      <div class="nw-card rv"><p class="label">What we need from you</p><ul class="ticks">${d.needs.map((t) => `<li>${icon("check")}<span>${esc(t)}</span></li>`).join("")}</ul></div>
      <div class="nw-card nw-wont rv"><p class="label">What we won't do</p><ul class="ticks">${d.wont.map((t) => `<li>${icon("x")}<span>${esc(t)}</span></li>`).join("")}</ul></div>
    </div></div></section>`;
}
// Who a product is for (industries whose solutions or services include it) and what usually comes next (the next kind of work).
function fitBlock(p) {
  const fits = INDUSTRIES.filter((i) => (SOLUTIONS[i.slug] || []).some(([, , prod]) => prod === p.slug) || i.services.includes(p.service));
  const at = PILLARS.findIndex((x) => x.slug === p.pillar);
  const nextPl = PIL[NEXT_PILLAR[p.pillar]] || PILLARS[(at + 1) % PILLARS.length];
  return `<section class="sec" style="padding-top:0"><div class="wrap fit">
    <div class="rv"><h2 class="label">Who it's for</h2><div class="fit-chips">${fits.length ? fits.map((i) => `<a class="fchip" href="#/industries/${i.slug}">${icon(i.icon)}${esc(i.name)}</a>`).join("") : `<span class="fchip">${icon("users")}Any local business or artist</span>`}</div>
      ${p.pillar === "ai" ? `<p class="fine" style="margin-top:12px">Our AI phone and chat lines aren't offered to medical, dental or therapy offices.</p>` : ""}
      ${guidesFor([p.slug]).length ? `<h2 class="label" style="margin:28px 0 12px">Read the guide</h2><div class="gcards gcards-1">${guidesFor([p.slug]).slice(0, 1).map((g) => guideCard(g)).join("")}</div>` : ""}</div>
    <div class="rv"><h2 class="label">What usually comes next · ${esc(nextPl.verb)}</h2><div class="fit-next">${productsOf(nextPl.slug).slice(0, 3).map((x) => productTile(x, { thumb: false })).join("")}</div></div>
  </div></section>`;
}

// ---------------------------------------------------------------- every question in one place
function allFaqs() {
  const groups = [{ id: "general", name: "General", items: HOME_FAQ, href: "#/how-we-work", icon: "chat" }];
  PILLARS.forEach((pl) => groups.push({ id: pl.slug, name: pl.name, items: PILLAR_DEPTH[pl.slug]?.faq || [], href: `#/products/${pl.slug}`, icon: pl.icon }));
  groups.push({ id: "trades", name: "By trade", items: INDUSTRIES.flatMap((i) => (IND_FAQ[i.slug] || []).map(([q, a]) => [`${i.name}: ${q}`, a])), href: "#/industries", icon: "users" });
  SERVICES.forEach((s) => { if (s.faq?.length) groups.push({ id: `svc-${s.slug}`, name: s.name, items: s.faq, href: `#/services/${s.slug}`, icon: s.icon }); });
  const merged = [];
  groups.forEach((g) => { const m = merged.find((x) => x.name === g.name); if (m) m.items = [...m.items, ...g.items.filter(([q]) => !m.items.some(([q2]) => q2 === q))]; else merged.push({ ...g, items: [...g.items] }); });
  return merged.filter((g) => g.items.length);
}
PAGES.faq = (parts) => {
  const groups = allFaqs(); const total = groups.reduce((n, g) => n + g.items.length, 0);
  return {
    title: "Questions and answers", dark: true, anchor: parts[1] ? `q-${parts[1]}` : null,
    html: `<section class="panel p-photo page-hero faq-hero"><div class="bg">${photo("interview", { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><span class="pill" style="justify-self:start">${icon("chat")} ${total} questions</span><h1 class="d-xl" style="color:#fff">Every question, <span class="neon-word">answered straight</span></h1><p class="lead">What owners ask us before they hire anyone, in one place. If yours isn't here, ask our AI or tell a person.</p>
      <label class="faq-find"><span class="sr">Filter the questions</span>${icon("search")}<input class="field" type="search" data-faq-find placeholder="Try: price, reviews, AI, own my site" autocomplete="off"></label>
      <div class="faq-pop" aria-label="Popular questions">${HOME_FAQ.slice(0, 4).map(([q], i) => `<a href="#/faq/general-${i}">${esc(q)}</a>`).join("")}</div></div></section>
    <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Asked most</span><h2 class="d-m">Six answers <span class="hl">owners want first</span></h2></div>
      <div class="faq-top">${HOME_FAQ.slice(0, 6).map(([q, ans], i) => `<article class="faq-card rv"><span class="n">${pad2(i + 1)}</span><h3>${esc(q)}</h3><p>${esc(ans)}</p></article>`).join("")}</div></div></section>
    <section class="sec faq-sec"><div class="wrap faq-layout">
      <nav class="faq-nav" aria-label="Topics"><p class="label">Topics</p><ul>${groups.map((g) => `<li><a href="#/faq/${g.id}-0" data-faq-nav="${g.id}"><span class="ic">${icon(g.icon)}</span><span>${esc(g.name)}</span><small>${g.items.length}</small></a></li>`).join("")}</ul>
        <div class="faq-ask"><b>Still stuck?</b><span>Our AI says it's an AI, and it tells you how to reach a person.</span>${btn("Ask our AI", null, { v: "neon", size: "s", attrs: "data-open-chat" })}</div></nav>
      <div class="faq-hub">
      ${groups.map((g) => `<section class="faq-g rv" data-faq-g="${g.id}" aria-labelledby="fg-${g.id}"><div class="faq-gh"><span class="ic">${icon(g.icon)}</span><h2 class="h-xs" id="fg-${g.id}">${esc(g.name)}</h2><span class="faq-c">${g.items.length}</span>${arrowLink("Go there", g.href)}</div>
        <div class="faq-list">${g.items.map(([q, a], i) => `<details class="qa" id="q-${g.id}-${i}" data-faq-q><summary>${esc(q)}<span class="chev">${icon("chevron")}</span></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join("")}</div></section>`).join("")}
      <div class="note" data-faq-none hidden>Nothing matches that. ${btn("Ask our AI", null, { v: "ink", size: "s", attrs: "data-open-chat" })}</div>
      </div>
    </div></section>
    ${ctaBlock()}`,
    mount: (root) => {
      if (parts[1]) { const d = document.getElementById(`q-${parts[1]}`); if (d) d.open = true; }
      const find = $("[data-faq-find]", root);
      find.addEventListener("input", () => {
        const toks = find.value.toLowerCase().split(/\s+/).filter(Boolean); let shown = 0;
        $$("[data-faq-g]", root).forEach((g) => {
          let n = 0;
          $$("[data-faq-q]", g).forEach((q) => { const hit = toks.every((t) => q.textContent.toLowerCase().includes(t)); q.hidden = !hit; if (hit) n++; });
          g.hidden = !n; shown += n;
          const link = $(`[data-faq-nav="${g.dataset.faqG}"]`, root); if (link) { link.parentElement.hidden = !n; $("small", link).textContent = String(n); }
        });
        $("[data-faq-none]", root).hidden = shown > 0;
      });
      // Highlight the topic being read in the side list.
      const links = $$("[data-faq-nav]", root);
      const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.toggleAttribute("aria-current", l.dataset.faqNav === e.target.dataset.faqG));
      }), { rootMargin: "-30% 0px -60% 0px" }) : null;
      $$("[data-faq-g]", root).forEach((g) => io?.observe(g));
      return () => io?.disconnect();
    },
  };
};

// ---------------------------------------------------------------- from hello to a year later
PAGES.journey = () => ({
  title: "Your first year",
  html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/how-we-work">${icon("back")}How we work</a><h1 class="d-xl">From hello <span class="hl">to a year later</span></h1><p class="lead">What working with us looks like, stage by stage. These are stages, not dates: your timing is agreed in writing before anything starts.</p><div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("Read the trust center", "#/trust", { v: "ink", size: "l" })}</div></div></section>
  <section class="sec"><div class="wrap jr">
    <ol class="jr-list">${JOURNEY.map((j, i) => `<li class="jr-step rv" data-jr="${i}"><span class="jr-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h2 class="h-s"><span class="sr">Stage ${i + 1}: </span>${esc(j.t)}</h2><p>${esc(j.d)}</p><dl class="jr-dl"><div><dt>${icon("user")}You</dt><dd>${esc(j.you)}</dd></div><div><dt>${icon("users")}Us</dt><dd>${esc(j.us)}</dd></div><div><dt>${icon("spark")}AI</dt><dd>${esc(j.ai)}</dd></div></dl></div></li>`).join("")}</ol>
    <div class="jr-stage" aria-hidden="true"><div class="jr-sticky"><span class="dotgrid"></span><p class="label jr-lab" data-jr-lab></p><div class="jr-mock" data-jr-mock></div><div class="jr-bar"><i data-jr-bar></i></div><p class="fine jr-fine">Sample screens. Not a real client.</p></div></div>
  </div></section>
  ${ctaBlock({ title: ["Start at stage one.", "Tell us what's going on."] })}`,
  mount: (root) => {
    const steps = $$("[data-jr]", root); const lab = $("[data-jr-lab]", root); const mockEl = $("[data-jr-mock]", root); const bar = $("[data-jr-bar]", root);
    let cur = -1;
    const show = (i) => {
      if (i === cur) return; cur = i; const j = JOURNEY[i];
      steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); });
      lab.textContent = `Stage ${String(i + 1).padStart(2, "0")} of ${JOURNEY.length} · ${j.t}`;
      mockEl.innerHTML = `<div class="fade-swap">${mockAny(j.mock)}</div>`;
      bar.style.transform = `scaleX(${(i + 1) / JOURNEY.length})`;
    };
    show(0);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(Number(e.target.dataset.jr)); }), { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  },
});

// ---------------------------------------------------------------- trust center
PAGES.trust = () => ({
  title: "Trust center", dark: true,
  html: `<section class="panel p-photo page-hero tr-hero"><div class="bg">${photo("owner-phone-counter", { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><span class="pill" style="justify-self:start">${icon("shield")} Trust center</span><h1 class="d-xl" style="color:#fff">What you can <span class="neon-word">hold us to</span></h1><p class="lead">Who owns what, how our AI behaves, how we handle messages and access, and the things we won't do for anyone. This is how we propose to work; the final terms go in writing before any work starts.</p>
    <ul class="tr-glance">${TRUST.map((g, i) => `<li><button type="button" data-tr-jump="${i}"><span class="ic">${icon(g.icon)}</span><span>${esc(g.t)}</span></button></li>`).join("")}</ul></div></section>
  <section class="sec tr-sec"><div class="wrap"><div class="trust">${TRUST.map((g, i) => `<article class="tr-card rv${g.icon === "x" ? " tr-wont" : ""}" id="tr-${i}"><div class="tr-top"><span class="ic">${icon(g.icon)}</span><span class="tr-n">${pad2(i + 1)}</span></div><h2 class="h-xs">${esc(g.t)}</h2><ul class="ticks">${g.items.map((t) => `<li>${icon(g.icon === "x" ? "x" : "check")}<span>${esc(t)}</span></li>`).join("")}</ul></article>`).join("")}</div>
    <p class="fine" style="margin-top:16px">Plain-words summary, not a contract. Real terms and a full privacy policy will be written with counsel before launch.</p></div></section>
  <section class="sec tr-hear-sec"><div class="wrap"><div class="tr-hear rv">
    <div><span class="pill" style="justify-self:start">Hear it for yourself</span><h2 class="d-m" style="color:#fff">The first thing our AI says</h2><p class="lead">Every AI we build introduces itself as an AI, before anything else. Here's how a sample after-hours call starts.</p><div class="row">${btn("Play the sample call", null, { v: "neon", attrs: "data-open-call" })}${btn("Read our AI promise", "#/ai-promise", { v: "ghost", tile: false })}</div></div>
    <figure class="tr-line"><span class="tr-badge">${icon("phone")} Sample greeting</span><blockquote>“Thanks for calling Example Plumbing Co. I'm the after-hours AI assistant, and this call is recorded. How can I help?”</blockquote><figcaption>Your business's name goes where the example is. You approve the words.</figcaption></figure>
  </div></div></section>
  <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Read more</span><h2 class="d-m">The details</h2></div>
    <div class="svc-chips svc-chips-3">${[["spark", "Our AI promise", "The rules every AI we build follows", "#/ai-promise"], ["shield", "Privacy", "What this site does with what you type", "#/privacy"], ["users", "Accessibility", "What we test, and what we don't claim", "#/accessibility"], ["layers", "Terms", "How every project starts", "#/terms"], ["calendar", "Your first year", "Every stage, from hello to a year later", "#/journey"], ["chat", "Questions and answers", "Every question owners ask us", "#/faq"]].map(([ic, t, d, h]) => `<a class="svc-chip rv" href="${h}"><span class="ic">${icon(ic)}</span><b>${t}</b><small>${d}</small><span class="link-arrow">Read<span class="chip-a">${icon("arrow")}</span></span></a>`).join("")}</div></div></section>
  ${ctaBlock()}`,
  mount: (root) => {
    $$("[data-tr-jump]", root).forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      const card = document.getElementById(`tr-${a.dataset.trJump}`); if (!card) return;
      card.scrollIntoView({ behavior: motionOff() ? "auto" : "smooth", block: "center" });
      card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
    }));
  },
});

// ---------------------------------------------------------------- site search (press / or Ctrl+K)
const SEARCH_KINDS = ["Page", "Product", "Service", "Who we help", "Solution", "Our work", "Free tool", "Guide", "Words we work by", "Question", "Glossary"];
const SITE_PAGES = [
  ["Home", "#/", "home", "Start here"], ["Services", "#/services", "layers", "Everything we build, by kind of work"], ["Who we help", "#/industries", "users", "Trades, shops, venues and artists"],
  ["Our work", "#/work", "star", "Live, built, in progress or concept"], ["See it work", "#/see-it-work", "play", "Interactive demos, honestly labelled"], ["How we work", "#/how-we-work", "users", "People first, AI where it helps"],
  ["Your first year", "#/journey", "calendar", "From hello to a year later"], ["Words we work by", "#/credo", "spark", "Twelve lines we hold ourselves to"], ["Trust center", "#/trust", "shield", "What you can hold us to"], ["About us", "#/about", "user", "Amy and Pavan"],
  ["Free tools", "#/tools", "spark", "Small tools, no sign-up, AI ones labelled"], ["Austin at 9 p.m.", "#/nine-pm", "phone", "One customer, one problem, three points of view"], ["Call lab", "#/nine-pm/lab", "shield", "Ten hard moments for an AI phone line"], ["Handoff sandbox", "#/nine-pm/sandbox", "layers", "Follow one call until a person owns it"], ["Pricing", "#/pricing", "check", "Amy sets every price, in writing"], ["Build my plan", "#/start", "spark", "Four taps to a draft plan"], ["Contact", "#/contact", "mail", "A person reads it"],
  ["Questions and answers", "#/faq", "chat", "Every question in one place"], ["Guides", "#/guides", "layers", "Plain-words guides with checklists"], ["Use cases", "#/use-cases", "briefcase", "Problems and what we'd build"], ["Plain-words glossary", "#/glossary", "layers", "Tech words, explained"],
  ["Mystery shop", "#/mystery-shop", "search", "A person tests your business, with your OK"], ["Our AI promise", "#/ai-promise", "spark", "The rules every AI we build follows"], ["Privacy", "#/privacy", "shield", "In plain words"],
  ["Terms", "#/terms", "layers", "How every project starts"], ["Accessibility", "#/accessibility", "users", "What we test"], ["Sitemap", "#/sitemap", "layers", "Every page"],
];
let searchIdx = null;
function searchIndex() {
  if (searchIdx) return searchIdx;
  const out = [];
  const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, " ");
  const add = (k, ic, t, s, h, extra = "") => out.push({ k, ic, t, s, h, tl: norm(t), hay: norm(`${t} ${s} ${extra}`) });
  SITE_PAGES.forEach(([t, h, ic, s]) => add("Page", ic, t, s, h));
  PRODUCTS.forEach((p) => add("Product", p.icon, p.name, p.line, `#/products/${p.slug}`, `${p.problem} ${PIL[p.pillar].name} ${PIL[p.pillar].verb}`));
  PILLARS.forEach((pl) => add("Service", pl.icon, pl.name, pl.problem, `#/products/${pl.slug}`, `${pl.verb} ${pl.build}`));
  SERVICES.forEach((s) => { add("Service", s.icon, s.name, s.menu, `#/services/${s.slug}`, s.lead); s.features.forEach((f) => add("Service", s.icon, f.title, `Part of ${s.name}`, `#/services/${s.slug}/${f.id}`, f.body)); });
  INDUSTRIES.forEach((i) => add("Who we help", i.icon, i.name, i.line, `#/industries/${i.slug}`, i.hi));
  Object.entries(SOLUTIONS).forEach(([k, list]) => list.forEach(([n, d], i) => add("Solution", IND[k].icon, n, `${IND[k].name} · ${d}`, `#/industries/${k}/s-${i}`)));
  WORK.forEach((w) => add("Our work", "star", w.title, `${w.status} · ${w.client}`, `#/work/${w.slug}`));
  TOOLS.forEach((t) => add("Free tool", t.icon, t.name, t.menu, `#/tools/${t.slug}`));
  CREDO.forEach((c) => add("Words we work by", "spark", c.line, c.means, "#/credo"));
  GUIDES.forEach((g) => add("Guide", g.icon, g.title, g.lead, `#/guides/${g.slug}`, g.sections.map(([h, p]) => `${h} ${p}`).join(" ")));
  allFaqs().forEach((g) => g.items.forEach(([q, a], i) => add("Question", "chat", q, g.name, `#/faq/${g.id}-${i}`, a)));
  GLOSSARY.forEach((g) => add("Glossary", "layers", g.term, g.def, `#/glossary/${g.slug}`));
  return (searchIdx = out);
}
// Words are loosely stemmed ("calls" finds "call"). Entries matching every word rank first, then by how
// many words match; title matches rank above body matches. Filler words are ignored.
const SEARCH_STOP = new Set("a an the my i im to for of and or in on is it me do you your with can how what does are we our".split(" "));
const searchWords = (q) => q.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, " ").split(/\s+/).filter((t) => t && !SEARCH_STOP.has(t))
  .map((t) => (t.length > 4 && t.endsWith("ing") ? t.slice(0, -3) : t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));
function searchFor(q) {
  const toks = searchWords(q); if (!toks.length) return [];
  return searchIndex().map((e) => {
    let sc = 0; let hit = 0;
    for (const t of toks) {
      if (!e.hay.includes(t)) continue;
      hit++; sc += e.tl.startsWith(t) ? 6 : ` ${e.tl}`.includes(` ${t}`) ? 4 : e.tl.includes(t) ? 3 : 1;
    }
    if (!hit) return null;
    return { e, sc: (hit === toks.length ? 20 : 0) + hit * 5 + sc - SEARCH_KINDS.indexOf(e.k) * 0.01 };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 30).map((x) => x.e);
}
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const markHits = (text, toks) => {
  if (!toks.length) return esc(text);
  return text.split(new RegExp(`(${toks.map(escRe).join("|")})`, "ig")).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join("");
};
const SEARCH_POPULAR = ["#/start", "#/products/ai-phone", "#/products/google-profile", "#/products/website-builder", "#/products/call-capture", "#/see-it-work", "#/journey", "#/trust", "#/faq"];

function renderSearch() {
  const el = document.createElement("div");
  el.className = "srch"; el.id = "srch"; el.hidden = true;
  el.innerHTML = `<div class="srch-dim" data-srch-close></div><div class="srch-box" role="dialog" aria-modal="true" aria-labelledby="srch-t">
    <h2 class="sr" id="srch-t">Search the site</h2>
    <div class="srch-in">${icon("search")}<input type="search" data-srch-q role="combobox" aria-expanded="true" aria-controls="srch-list" aria-autocomplete="list" aria-label="Search services, trades, tools and questions" placeholder="Search services, trades, tools, questions" autocomplete="off" spellcheck="false"><button type="button" class="srch-x" data-srch-close aria-label="Close search">Esc</button></div>
    <div class="srch-list" id="srch-list" role="listbox" aria-label="Results" data-srch-list></div>
    <div class="srch-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span class="srch-ct" data-srch-ct aria-live="polite"></span></div>
  </div>`;
  document.body.appendChild(el);
  const input = $("[data-srch-q]", el); const list = $("[data-srch-list]", el); const count = $("[data-srch-ct]", el); const closeBtn = $(".srch-x", el);
  let opener = null; let active = 0; let items = [];
  const byHref = Object.fromEntries(searchIndex().map((e) => [e.h, e]));
  const setActive = (n) => {
    const opts = $$("[role=option]", list); if (!opts.length) { input.removeAttribute("aria-activedescendant"); return; }
    active = (n + opts.length) % opts.length;
    opts.forEach((o, k) => o.setAttribute("aria-selected", String(k === active)));
    input.setAttribute("aria-activedescendant", opts[active].id);
    opts[active].scrollIntoView({ block: "nearest" });
  };
  const draw = () => {
    const q = input.value.trim(); const toks = searchWords(q);
    items = q ? searchFor(q) : SEARCH_POPULAR.map((h) => byHref[h]).filter(Boolean);
    if (!items.length) {
      list.innerHTML = `<div class="srch-none"><b>Nothing matches “${esc(q)}”.</b><span>Try a trade or a problem, like “missed calls” or “reviews”, or ask our AI.</span>${btn("Ask our AI", null, { v: "ink", size: "s", attrs: "data-open-chat" })}</div>`;
      count.textContent = "No results"; input.removeAttribute("aria-activedescendant"); return;
    }
    const groups = []; const seen = {};
    items.forEach((e) => { const k = q ? e.k : "Popular"; if (!seen[k]) groups.push((seen[k] = { k, list: [] })); seen[k].list.push(e); });
    let n = 0;
    list.innerHTML = groups.map((g, gi) => `<div role="group" aria-labelledby="sg-${gi}"><div class="srch-g" id="sg-${gi}" role="presentation">${esc(g.k)}</div>${g.list.map((e) => `<a class="srch-o" role="option" id="so-${n++}" href="${e.h}" tabindex="-1" aria-selected="false"><span class="ic">${icon(e.ic)}</span><span class="srch-tx"><b>${markHits(e.t, toks)}</b><small>${esc(e.s)}</small></span><span class="srch-k">${esc(e.k)}</span></a>`).join("")}</div>`).join("");
    count.textContent = q ? `${items.length} result${items.length === 1 ? "" : "s"}` : "Popular";
    setActive(0);
  };
  const go = (href) => { close(false); navTo(href); };
  const open = (from) => {
    window.__closeMenus?.();
    opener = from instanceof HTMLElement ? from : null;
    el.hidden = false; document.body.style.overflow = "hidden";
    // Everything behind the search is out of reach for keyboards and screen readers until it closes.
    [...document.body.children].forEach((n) => { if (n !== el && !n.inert) { n.inert = true; n.dataset.srchInert = ""; } });
    input.value = ""; draw();
    requestAnimationFrame(() => { el.classList.add("show"); input.focus(); });
  };
  function close(restore = true) {
    el.classList.remove("show"); el.hidden = true; document.body.style.overflow = "";
    $$("[data-srch-inert]").forEach((n) => { n.inert = false; delete n.dataset.srchInert; });
    if (restore) opener?.focus?.();
  }
  window.__openSearch = open;
  input.addEventListener("input", draw);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") { const o = $$("[role=option]", list)[active]; if (o) { e.preventDefault(); go(o.getAttribute("href")); } }
  });
  list.addEventListener("click", (e) => { const o = e.target.closest("[role=option]"); if (o) { e.preventDefault(); go(o.getAttribute("href")); } else if (e.target.closest("[data-open-chat]")) close(false); });
  list.addEventListener("mousemove", (e) => { const o = e.target.closest("[role=option]"); if (o) setActive($$("[role=option]", list).indexOf(o)); });
  $$("[data-srch-close]", el).forEach((b) => b.addEventListener("click", () => close()));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Tab") { e.preventDefault(); (document.activeElement === input ? closeBtn : input).focus(); }
  });
  const typing = (t) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  document.addEventListener("keydown", (e) => {
    if (!el.hidden) return;
    if ((e.key === "/" && !typing(e.target)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); open(document.activeElement); }
  });
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-open-search]"); if (t) { e.preventDefault(); open(t); } });
}

// ---------------------------------------------------------------- page chrome: reading progress and back to top
function renderChrome() {
  const bar = document.createElement("div"); bar.className = "sprog"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
  const top = document.createElement("button"); top.type = "button"; top.className = "totop"; top.setAttribute("aria-label", "Back to top"); top.innerHTML = icon("chevron");
  document.body.append(bar, top);
  const fill = $("i", bar); let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    top.classList.toggle("show", scrollY > 1400);
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  top.addEventListener("click", () => { scrollTo({ top: 0, behavior: motionOff() ? "auto" : "smooth" }); $("#main").focus({ preventScroll: true }); });
  window.__chrome = update;
}

// The plan as plain text, for copying or saving.
// A plain browser download.
const browserSaver = {
  save: async ({ filename, data }) => {
    const type = filename.endsWith(".svg") ? "image/svg+xml" : "text/plain;charset=utf-8";
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
};
const getDownloads = () => Promise.resolve(browserSaver);
const FAQ_PHOTO = { story: "newspapers-table", visibility: "owner-phone-counter", web: "laptop-website", ai: "call-at-dusk", systems: "studio-team" };

// ---------------------------------------------------------------- v15: season map, try-it, guides
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GUIDE = bySlug(GUIDES);
const guidesFor = (slugs) => GUIDES.filter((g) => g.products.some((p) => slugs.includes(p)));
const pad2 = (n) => String(n).padStart(2, "0");

// A twelve-month bar strip: busy, steady and slow months for a trade, with this month marked.
function seasonBlock(ind) {
  const s = SEASONS[ind.slug]; if (!s) return "";
  const now = new Date().getMonth();
  const kind = (i) => (s.busy.includes(i) ? "busy" : s.slow.includes(i) ? "slow" : "mid");
  const word = { busy: "busy", mid: "steady", slow: "slow" };
  return `<section class="sec panel p-ink" aria-labelledby="yr-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Your year</span><h2 class="d-m" id="yr-h" style="color:#fff">Ready <span class="neon-word">before the rush</span></h2></div><p class="lead">A typical year for ${esc(ind.hi)} around Austin, and what we'd do at each point. Yours may be different, so we start from your own calls.</p></div>
    <ol class="yr rv" aria-label="Typical busy and slow months">${MONTHS.map((m, i) => `<li class="yr-m yr-${kind(i)}${i === now ? " now" : ""}"><i></i><b>${m}</b><span class="sr">: ${word[kind(i)]}${i === now ? ", this month" : ""}</span></li>`).join("")}</ol>
    <div class="yr-key rv" aria-hidden="true"><span><i class="k-busy"></i>Busy</span><span><i class="k-mid"></i>Steady</span><span><i class="k-slow"></i>Slow</span><span><i class="k-now"></i>This month</span></div>
    <div class="steps steps-3 yr-moves">${["Before the rush", "During the rush", "After the rush"].map((t, i) => `<div class="step rv"><span class="n">${pad2(i + 1)}</span><h3>${t}</h3><p>${esc(s.moves[i])}</p></div>`).join("")}</div>
    <p class="fine" style="margin-top:14px;color:var(--on-ink-mute)">A typical pattern, not data about your business.</p>
  </div></section>`;
}

function tryButton(p, v = "soft") {
  const t = TRY_IT[p.slug]; if (!t) return btn("See it work", "#/see-it-work", { v, size: "l" });
  const [label, target] = t;
  if (target === "call") return btn(label, null, { v, size: "l", attrs: "data-open-call" });
  if (target === "chat") return btn(label, null, { v, size: "l", attrs: "data-open-chat" });
  return btn(label, target, { v, size: "l" });
}

function guideCard(g, { dark = false } = {}) {
  return `<a class="gcard rv${dark ? " gcard-dark" : ""}" href="#/guides/${g.slug}"><span class="gc-top"><span class="ic">${icon(g.icon)}</span><span class="tag">${g.mins} min read</span></span><b>${esc(g.title)}</b><small>${esc(g.lead)}</small><span class="link-arrow">Read the guide<span class="chip-a">${icon("arrow")}</span></span></a>`;
}
function guidesBlock(list, title, { dark = false } = {}) {
  if (!list.length) return "";
  return `<section class="sec${dark ? " panel p-ink" : ""}"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Plain-words guides</span><h2 class="d-m"${dark ? ' style="color:#fff"' : ""}>${esc(title)}</h2></div><div class="gcards">${list.map((g) => guideCard(g, { dark })).join("")}</div></div></section>`;
}

const guideChecks = {};
PAGES.guides = (parts) => {
  if (parts[1]) return GUIDE[parts[1]] ? guidePage(GUIDE[parts[1]], parts[2]) : PAGES["404"]();
  return {
    title: "Guides",
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/">${icon("back")}Home</a><h1 class="d-xl">Plain-words guides, <span class="hl">free to keep</span></h1><p class="lead">Short guides we wrote for owners who'd rather do it themselves, or want to know what good looks like before they hire anyone. Each one ends with a checklist.</p></div></section>
    <section class="sec" style="padding-top:20px"><div class="wrap"><div class="gcards gcards-feature">${GUIDES.map((g) => guideCard(g)).join("")}</div><p class="fine" style="margin-top:16px">Written by us. Plain-words summaries, not legal advice.</p></div></section>
    ${ctaBlock()}`,
  };
};

// One labelled sample per guide: the thing the guide tells you to make, shown made.
const sampleLines = (rows) => `<div class="gd-lines">${rows.map(([k, v]) => `<p><small>${esc(k)}</small>${esc(v)}</p>`).join("")}</div>`;
const GUIDE_SAMPLE = {
  "ai-phone-questions": { title: "The first thing a good AI line says", note: "Example business. You approve the real words before anything goes live.",
    body: () => sampleLines([["Greeting", "Thanks for calling Example Plumbing Co. I'm the after-hours AI assistant, and this call is recorded. How can I help?"], ["When it isn't sure", "I don't want to guess about that. I'll take your details, and a person from the team will call you back."], ["In an emergency", "If anyone is in danger, please hang up and call 911."]]) },
  "google-profile-afternoon": { title: "A profile that answers the basics", note: "Sample profile. Every detail must be true for your business.",
    body: () => `<div class="gd-mock">${mocks.profile()}</div>${sampleLines([["Category", "The one that matches your main work"], ["Hours", "Including holidays, so nobody drives to a locked door"], ["Photos", "Real work, your team, your storefront or truck"]])}` },
  "pitch-local-news": { title: "A pitch note an editor can use", note: "Example business and facts. Every fact in a real pitch must be true and checked.",
    body: () => sampleLines([["Subject", "Round Rock plumber teaches neighbors to find their shut-off valve, free, Saturday"], ["What happened", "Example Plumbing Co. is holding a free 30-minute class on finding and turning off your water."], ["Why neighbors care", "Knowing where the valve is can save a kitchen when a pipe bursts."], ["When and where", "Saturday at 10 a.m., at a neighborhood library. Free, no sign-up."], ["Contact", "[Your name and phone]"]]) },
  "asking-for-reviews": { title: "A review ask that gets read", note: "Send it to every customer, not just the happy ones. Never offer anything in return.",
    body: () => `<div class="gd-mock">${mk("m-sms", `${mkH("Text message", "Example Plumbing Co.")}<span class="bub ai">Hi, it's the team at Example Plumbing Co. Thanks for having us out today. If you have a minute, would you share how it went? [review link]</span>${mkF("One link. No discount, no gift. Sent to every customer.")}`)}</div>` },
  "plug-lead-leaks": { title: "Where leads slip away, in one line", note: "A sample map. Your own leaks show up when you run the lead-leak check.",
    body: () => `<ol class="gd-leaks">${[["phone", "Call", "Rings out after hours"], ["layers", "Form", "Lands in an inbox nobody checks"], ["mail", "Quote", "Sent, then never followed up"], ["chat", "Reply", "Takes two days"], ["chart", "Source", "Nobody knows which sign worked"]].map(([ic, t, dd]) => `<li><span class="ic">${icon(ic)}</span><b>${esc(t)}</b><small>${esc(dd)}</small></li>`).join("")}</ol>` },
};

function guidePage(g, sub) {
  const others = GUIDES.filter((x) => x !== g);
  const done = (guideChecks[g.slug] ??= new Set());
  return {
    title: g.title, anchor: sub ? `gs-${sub}` : null,
    html: `<section class="panel p-grain page-hero"><div class="wrap"><a class="crumb" href="#/guides">${icon("back")}Guides</a><div class="row"><span class="tag">${icon(g.icon)} Guide</span><span class="tag">${g.mins} min read</span></div><h1 class="d-l">${esc(g.title)}</h1><p class="lead">${esc(g.lead)}</p></div></section>
    <section class="sec" style="padding-top:24px"><div class="wrap gd">
      <nav class="gd-toc" aria-label="In this guide"><p class="label">In this guide</p><ol>${g.sections.map(([h], i) => `<li><a href="#/guides/${g.slug}/${i}" data-gtoc="${i}"><span>${pad2(i + 1)}</span>${esc(h)}</a></li>`).join("")}<li><a href="#/guides/${g.slug}/check" data-gtoc="check"><span>${icon("check")}</span>Your checklist</a></li></ol></nav>
      <article class="gd-body">
        ${g.sections.map(([h, p], i) => `<section class="gd-s rv" id="gs-${i}" data-gsec="${i}"><span class="gd-n" aria-hidden="true">${pad2(i + 1)}</span><h2 class="h-s">${esc(h)}</h2><p>${esc(p)}</p></section>`).join("")}
        ${GUIDE_SAMPLE[g.slug] ? `<figure class="gd-sample rv"><figcaption><span class="tag">${icon("layers")} Sample</span><b>${esc(GUIDE_SAMPLE[g.slug].title)}</b></figcaption>${GUIDE_SAMPLE[g.slug].body()}<p class="fine" style="margin:0">${esc(GUIDE_SAMPLE[g.slug].note)}</p></figure>` : ""}
        <section class="gd-check rv" id="gs-check" data-gsec="check" aria-labelledby="gch-h"><div class="gd-ch-h"><h2 class="h-xs" id="gch-h">Your checklist</h2><span class="gd-ct" data-gct aria-live="polite"></span></div><div class="gd-bar" aria-hidden="true"><i data-gbar></i></div>
          ${g.check.map((c, i) => `<label class="check-row"><input type="checkbox" data-gc="${i}"${done.has(i) ? " checked" : ""}><span>${esc(c)}</span></label>`).join("")}
          <p class="fine" style="margin:10px 0 0">Ticks stay on this page only. Nothing is saved or sent.</p></section>
        <p class="note">${esc(g.note)}</p>
        ${g.tool ? `<div class="row">${btn(`Try it: ${TOOLS.find((t) => t.slug === g.tool).name}`, `#/tools/${g.tool}`, { v: "neon", size: "l" })}${btn("Build my plan", "#/start", { v: "ink", size: "l" })}</div>` : `<div class="row">${btn("Build my plan", "#/start", { v: "neon", size: "l" })}${btn("Hear a sample call", null, { v: "ink", size: "l", attrs: "data-open-call" })}</div>`}
      </article>
    </div></section>
    <section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Where we can help</span><h2 class="d-m">Rather have us do it?</h2></div><div class="ptiles ptiles-wide">${g.products.map((s) => productTile(PRD[s])).join("")}</div></div></section>
    ${guidesBlock(others, "More guides")}
    ${ctaBlock()}`,
    mount: (root) => {
      const boxes = $$("[data-gc]", root); const ct = $("[data-gct]", root); const bar = $("[data-gbar]", root);
      const draw = () => { ct.textContent = `${done.size} of ${boxes.length}`; bar.style.transform = `scaleX(${done.size / boxes.length})`; };
      boxes.forEach((b) => b.addEventListener("change", () => { const i = Number(b.dataset.gc); b.checked ? done.add(i) : done.delete(i); draw(); }));
      draw();
      // Table of contents follows the section in the middle of the screen, starting on the first one.
      const links = $$("[data-gtoc]", root);
      links[0]?.setAttribute("aria-current", "true");
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => (a.dataset.gtoc === e.target.dataset.gsec ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      }), { rootMargin: "-40% 0px -55% 0px" });
      $$("[data-gsec]", root).forEach((s) => io.observe(s));
      return () => io.disconnect();
    },
  };
}

// Use cases: one trade at a time, picked from tabs.
function wireUseCases(root) {
  const tabs = $$("[data-uc]", root); const panel = $("[data-uc-panel]", root); if (!panel) return null;
  const show = (k, focus = false) => {
    const ind = INDUSTRIES[k];
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === k)); t.tabIndex = i === k ? 0 : -1; });
    panel.setAttribute("aria-labelledby", tabs[k].id);
    panel.innerHTML = `<div class="head-split"><div class="head"><span class="pill" style="justify-self:start">${icon(ind.icon)} ${esc(ind.name)}</span><h2 class="d-m">For ${esc(ind.hi)}</h2></div><div style="display:grid;gap:14px;justify-items:start"><p class="lead">${esc(ind.line)}</p>${arrowLink(`Everything for ${ind.hi}`, `#/industries/${ind.slug}`)}</div></div>${solutionGrid(ind)}`;
    observeReveals(panel);
    if (focus) tabs[k].focus();
  };
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => show(k));
    t.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); show((k + d + tabs.length) % tabs.length, true); } });
  });
  show(0);
  return null;
}

// ---------------------------------------------------------------- v16: words we work by, one crew, agency scorecard, lit-up studio, review cards
// Each word is its own span so a line can "light up" word by word. Spaces stay real text, so lines still wrap normally.
const litWords = (line) => esc(line).split(" ").map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(" ");
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card";
const saveError = (e) => (e?.code === "declined" ? "Not saved." : e?.code === "rate_limited" ? "One moment, then try again." : "Saving isn't available here.");

// A pull quote from our own lines. It lights up when it scrolls into view (the .rv reveal adds .in).
const PQ_PHOTOS = ["austin-night", "night-storefront", "home-dusk", "call-at-dusk", "neon-maker", "austin-sunset"];
function pullQuote(n) {
  const c = CREDO[n];
  return `<section class="pq-sec pq-photo panel" aria-label="Words we work by"><span class="ph-bg" aria-hidden="true">${photo(PQ_PHOTOS[n % PQ_PHOTOS.length], { sizes: "100vw", decor: true })}</span><div class="wrap"><figure class="pq rv"><blockquote><p class="lit-words">${litWords(c.line)}</p></blockquote>
    <figcaption><span class="label">Words we work by · ${pad2(n + 1)} of ${CREDO.length}</span><span class="pq-means">${esc(c.means)}</span>${arrowLink("All twelve lines", "#/credo")}</figcaption></figure></div></section>`;
}

// Home band: one of our lines at a time, words lighting up in turn. Sits where the old single quote was.
function credoBand() {
  const c = CREDO[0];
  return `<section class="panel p-photo quote-band credo-band" aria-labelledby="cb-h"><div class="bg">${photo("printing-press", { decor: true })}</div><div class="wrap">
    <div class="cb-main rv" data-cb>
      <h2 class="label cb-lab" id="cb-h">Words we work by <span class="cb-n" data-cb-n>01 / ${CREDO.length}</span></h2>
      <blockquote class="cb-q"><p class="lit-words on" data-cb-q>${litWords(c.line)}</p><cite data-cb-means>${esc(c.means)}</cite></blockquote>
      <div class="cb-ctl"><button type="button" class="round-btn" data-cb-prev aria-label="Previous line">${icon("back")}</button><button type="button" class="round-btn" data-cb-next aria-label="Next line">${icon("arrow")}</button><button type="button" class="pause-chip" data-cb-pause>${icon("pause")}<span>Pause</span></button>${arrowLink("All twelve lines", "#/credo")}</div>
      <p class="fine" style="margin:0">Our own lines, not client quotes.</p>
    </div>
    <div class="glass-card rv"><span class="big">Since 2004</span><span>Amy's Austin marketing and PR practice has a public record going back to 2004.</span><small class="pending">Wording pending Amy's OK</small>${btn("Meet the team", "#/about", { v: "neon" })}</div>
  </div></section>`;
}
function wireCredoBand(root) {
  const box = $("[data-cb]", root); if (!box) return null;
  const q = $("[data-cb-q]", box); const means = $("[data-cb-means]", box); const n = $("[data-cb-n]", box);
  let cur = 0;
  const show = (i) => {
    cur = i; const c = CREDO[i];
    q.classList.remove("on"); q.innerHTML = litWords(c.line); means.textContent = c.means; n.textContent = `${pad2(i + 1)} / ${CREDO.length}`;
    void q.offsetWidth; q.classList.add("on");
  };
  const rot = autoRotate(CREDO.length, show, $("[data-cb-pause]", box), 6500);
  $("[data-cb-prev]", box).addEventListener("click", () => { rot.stopForUser(); rot.go((cur - 1 + CREDO.length) % CREDO.length); });
  $("[data-cb-next]", box).addEventListener("click", () => { rot.stopForUser(); rot.go((cur + 1) % CREDO.length); });
  return rot.stop;
}

// ---------------------------------------------------------------- one crew vs. five vendors
// Node positions in a 100 x 100 square. "crew" sits on a ring; "vendors" scatters them, with crossed, broken lines.
const CREW_POS = {
  crew: [[50, 14], [84.2, 38.9], [71.2, 79.1], [28.8, 79.1], [15.8, 38.9]],
  vendors: [[18, 15], [82, 13], [84, 60], [42, 87], [17, 64]],
};
const VEND_LINKS = [[0, 2], [1, 3], [4, 1], [2, 4], [0, 3]];
function crewBlock() {
  const P = CREW_POS.crew; const V = CREW_POS.vendors;
  const arc = (i) => { const [x1, y1] = P[i]; const [x2, y2] = P[(i + 1) % P.length]; return `M${x1} ${y1} A36 36 0 0 1 ${x2} ${y2}`; };
  return `<section class="sec panel p-ink crew-sec" aria-labelledby="crew-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">One crew or five vendors</span><h2 class="d-m" id="crew-h" style="color:#fff">Five kinds of work. <span class="neon-word">No gaps between them.</span></h2></div><p class="lead">Many owners end up with a press person, a search person, a web person, a phone service and a CRM, and nobody owns the handoffs. Flip the switch to see the difference.</p></div>
    <div class="crew rv" data-crew data-mode="crew">
      <div class="crew-switch" role="group" aria-label="Show the work as"><button type="button" data-crew-mode="crew" aria-pressed="true">${icon("users")}One crew</button><button type="button" data-crew-mode="vendors" aria-pressed="false">${icon("layers")}Five vendors</button></div>
      <div class="crew-cap" data-crew-cap aria-live="polite"></div>
      <div class="crew-map">
        <svg class="crew-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <circle class="cl-ring" cx="50" cy="50" r="36"/>
          <g class="cl-crew">${P.map((_, i) => `<path class="cl-arc" d="${arc(i)}"/><path class="cl-pulse" d="${arc(i)}" pathLength="100" style="--d:${(i * 0.6).toFixed(1)}s"/>`).join("")}</g>
          <g class="cl-vend">${VEND_LINKS.map(([a, b]) => `<line x1="${V[a][0]}" y1="${V[a][1]}" x2="${V[b][0]}" y2="${V[b][1]}"/>`).join("")}</g>
        </svg>
        <div class="crew-q" aria-hidden="true">${VEND_LINKS.map(([a, b]) => `<span style="left:${(V[a][0] + V[b][0]) / 2}%;top:${(V[a][1] + V[b][1]) / 2}%">?</span>`).join("")}</div>
        <div class="crew-hub" aria-hidden="true"><b>One crew</b><small>One plan<br>One set of facts</small></div>
        ${PILLARS.map((p, i) => `<button type="button" class="crew-n" data-crew-n="${i}" aria-pressed="${i === 0}" style="--cx:${P[i][0]}%;--cy:${P[i][1]}%;--vx:${V[i][0]}%;--vy:${V[i][1]}%"><span class="ic">${icon(p.icon)}</span><b>${esc(p.name)}</b></button>`).join("")}
      </div>
    </div>
  </div></section>`;
}
function wireCrew(root) {
  const box = $("[data-crew]", root); if (!box) return null;
  const cap = $("[data-crew-cap]", box); const nodes = $$("[data-crew-n]", box); const modes = $$("[data-crew-mode]", box); const arcs = $$(".cl-arc", box);
  let sel = 0; let mode = "crew";
  const draw = () => {
    box.dataset.mode = mode;
    nodes.forEach((n, k) => n.setAttribute("aria-pressed", String(k === sel)));
    modes.forEach((m) => m.setAttribute("aria-pressed", String(m.dataset.crewMode === mode)));
    arcs.forEach((a, k) => a.classList.toggle("on", k === sel));
    const from = PILLARS[sel]; const to = PILLARS[(sel + 1) % PILLARS.length];
    const crew = mode === "crew"; const lines = crew ? ONE_CREW.crew : ONE_CREW.vendors;
    cap.innerHTML = `<p class="label">${crew ? `Handoff ${pad2(sel + 1)} · ${esc(from.name)} ${icon("arrow")} ${esc(to.name)}` : `Where it can break · ${esc(from.name)}`}</p><h3 class="h-xs">${esc(lines[sel])}</h3>
      <ol class="crew-list${crew ? "" : " crew-gaps"}">${lines.map((t, k) => `<li${k === sel ? ' class="on"' : ""}><button type="button" data-crew-pick="${k}">${icon(crew ? "check" : "x")}<span>${esc(t)}</span></button></li>`).join("")}</ol>
      ${crew ? "" : `<p class="fine" style="margin:0">What can happen, not a claim about any company.</p>`}`;
  };
  box.addEventListener("click", (e) => {
    const m = e.target.closest("[data-crew-mode]"); const n = e.target.closest("[data-crew-n]"); const p = e.target.closest("[data-crew-pick]");
    if (m) mode = m.dataset.crewMode; else if (n) sel = Number(n.dataset.crewN); else if (p) sel = Number(p.dataset.crewPick); else return;
    draw();
    if (p) $(`[data-crew-pick="${sel}"]`, cap)?.focus();
  });
  draw();
  return null;
}

// ---------------------------------------------------------------- agency scorecard
const sc = { names: ["", ""], ans: {} }; // ans["question:agency"] = "yes" | "no" | "unsure"
const SC_OPTS = [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]];
const scName = (a) => sc.names[a].trim() || `Agency ${"AB"[a]}`;
function scorecardTeaser() {
  return `<section class="sec panel p-grain" aria-labelledby="sct-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Don't take our word for it</span><h2 class="d-m" id="sct-h">Twelve questions to ask <span class="hl">anyone you hire.</span> Us included.</h2></div><p class="lead">The answers tell you who'll still be there when something breaks. Score up to two agencies side by side, with our answer next to every question.</p></div>
    <div class="sct">${[0, 3, 5, 9].map((i) => { const x = SCORECARD[i]; return `<article class="sct-card rv"><span class="n">${pad2(i + 1)}</span><h3>${esc(x.q)}</h3><p class="sct-ours"><b>Our answer</b>${esc(x.ours)}</p></article>`; }).join("")}</div>
    <div class="row" style="margin-top:22px">${btn("Score any agency", "#/tools/agency-scorecard", { v: "neon", size: "l" })}${btn("Read the trust center", "#/trust", { v: "ink", size: "l" })}</div>
  </div></section>`;
}
function scorecardBody() {
  return `<div class="sc" data-sc>
    <div class="tool-box sc-names"><p class="label">Who are you comparing?</p><div class="qc-two">${[0, 1].map((a) => `<label style="display:grid;gap:6px;font-weight:600">Agency ${"AB"[a]}<input class="field" data-sc-name="${a}" maxlength="40" placeholder="${a ? "Another agency (optional)" : "An agency you're talking to"}" value="${esc(sc.names[a])}" autocomplete="off"></label>`).join("")}</div><p class="fine" style="margin:0">Ask every agency these twelve, us included, and get the answers in writing. Nothing here is sent anywhere.</p></div>
    <ol class="sc-list">${SCORECARD.map((x, i) => `<li class="sc-q rv"><div class="sc-qh"><span class="n">${pad2(i + 1)}</span><div><h2 class="h-xs">${esc(x.q)}</h2><p>${esc(x.why)}</p></div></div>
      <div class="sc-ans"><div class="sc-us"><span class="sc-who">${esc(BRAND.name)}</span><p>${esc(x.ours)}</p>${arrowLink("Where we say it", x.link)}</div>
      ${[0, 1].map((a) => `<div class="sc-them"><span class="sc-who" data-sc-label="${a}">${esc(scName(a))}</span><div class="seg" role="group" data-sc-group="${a}" aria-label="${esc(`${scName(a)}: ${x.q}`)}">${SC_OPTS.map(([v, l]) => `<button type="button" data-sc-v="${i}:${a}:${v}" aria-pressed="${sc.ans[`${i}:${a}`] === v}">${l}</button>`).join("")}</div></div>`).join("")}</div></li>`).join("")}</ol>
    <div class="sc-sum" data-sc-sum aria-live="polite"></div>
    <div class="row">${btn("Copy my scorecard", null, { v: "ink", size: "l", attrs: "data-sc-copy" })}${btn("Save as a file", null, { v: "soft", size: "l", attrs: "data-sc-save hidden" })}${btn("Ask us all twelve", "#/contact", { v: "neon", size: "l" })}</div>
    <p class="fine" data-sc-msg aria-live="polite"></p>
  </div>`;
}
function wireScorecard(root) {
  const box = $("[data-sc]", root); const sum = $("[data-sc-sum]", box); const msg = $("[data-sc-msg]", box);
  const count = (a, v) => SCORECARD.filter((_, i) => sc.ans[`${i}:${a}`] === v).length;
  const used = (a) => sc.names[a].trim() || SCORECARD.some((_, i) => sc.ans[`${i}:${a}`]);
  const draw = () => {
    sum.innerHTML = `<p class="label">Your tally</p><div class="sc-bars">${[0, 1].map((a) => { const y = count(a, "yes"); const n = count(a, "no"); const u = count(a, "unsure"); return `<div class="sc-bar"><b>${esc(scName(a))}</b><span class="sc-track"><i style="--w:${(y / SCORECARD.length) * 100}%"></i></span><small>${y} yes · ${n} no · ${u} not sure · ${SCORECARD.length - y - n - u} not asked yet</small></div>`; }).join("")}</div><p class="fine" style="margin:0">Our own answers sit next to each question. Ask us to put them in writing, too.</p>`;
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sc-v]"); if (!b) return;
    const [i, a, v] = b.dataset.scV.split(":"); const k = `${i}:${a}`;
    if (sc.ans[k] === v) delete sc.ans[k]; else sc.ans[k] = v; // a second tap clears the answer
    $$(`[data-sc-v^="${k}:"]`, box).forEach((x) => x.setAttribute("aria-pressed", String(sc.ans[k] === x.dataset.scV.split(":")[2])));
    draw();
  });
  $$("[data-sc-name]", box).forEach((inp) => inp.addEventListener("input", () => {
    const a = Number(inp.dataset.scName); sc.names[a] = inp.value;
    $$(`[data-sc-label="${a}"]`, box).forEach((l) => { l.textContent = scName(a); });
    $$(`[data-sc-group="${a}"]`, box).forEach((g, i) => g.setAttribute("aria-label", `${scName(a)}: ${SCORECARD[i].q}`));
    draw();
  }));
  const text = () => [`Agency scorecard · ${BRAND.name} free tools`, "Twelve questions to ask any agency, us included. Get every answer in writing.", "",
    ...SCORECARD.flatMap((x, i) => [`${i + 1}. ${x.q}`, `   ${BRAND.name}: ${x.ours}`,
      ...[0, 1].filter(used).map((a) => `   ${scName(a)}: ${({ yes: "Yes", no: "No", unsure: "Not sure" })[sc.ans[`${i}:${a}`]] || "Not asked yet"}`), ""])].join("\n");
  $("[data-sc-copy]", box).addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text()); msg.textContent = "Copied. Paste it anywhere."; }
    catch { msg.textContent = "Copying isn't allowed here. Use Save as a file, or take a screenshot."; }
  });
  getDownloads().then((dl) => {
    const b = $("[data-sc-save]", box); if (!dl || !b) return;
    b.hidden = false;
    b.addEventListener("click", async () => { try { await dl.save({ filename: "agency-scorecard.txt", data: text() }); msg.textContent = "Saved."; } catch (e) { msg.textContent = saveError(e); } });
  });
  draw();
}

// ---------------------------------------------------------------- your business, lit up
const lit = { name: "", trade: "plumbing", town: "Austin", ai: {} };
const litKey = () => `${lit.name}|${lit.trade}|${lit.town}`;
// AI lines that break a standing rule are dropped and the rule-based line is used instead.
const LIT_BANNED = /24\/7|never miss|guarantee|#1|number one|\bbest\b|\bpartners?\b|ADA compliant|\$\s?\d|\d\s?%|\bfree\b/i;

function signHtml(text, sub = "Austin") {
  const t = text.trim() || "Your name here";
  const letters = [...t].map((ch, i) => (ch === " " ? " " : `<span style="--i:${i}">${esc(ch)}</span>`)).join("");
  return `<span class="sign-t" style="--len:${Math.max(7, [...t].length)}">${letters}</span><span class="sign-sub">${esc(sub.trim() || "Austin")}</span>`;
}
// The saved sign is a standalone SVG. Its font loads when it's opened in a browser; elsewhere it falls back to a rounded sans.
function signSvg(text, sub) {
  const size = Math.max(64, Math.min(190, Math.round(2400 / Math.max(6, [...text].length))));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
<defs><style>@import url('https://fonts.googleapis.com/css2?family=Tilt+Neon&amp;display=swap');</style>
<filter id="glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="tile" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#151a33"/><path d="M0 30H120M60 0V30M0 30V60M120 30V60" stroke="#0b0f22" stroke-width="4"/></pattern>
<radialGradient id="halo" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#ffd23f" stop-opacity="0.22"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>
<rect width="1600" height="900" fill="url(#tile)"/><rect width="1600" height="900" fill="url(#halo)"/>
<text x="800" y="460" text-anchor="middle" font-family="Tilt Neon, Arial Rounded MT Bold, Arial, sans-serif" font-size="${size}" fill="#fff6c8" stroke="#ffd23f" stroke-width="3" filter="url(#glow)">${esc(text)}</text>
<text x="800" y="${460 + Math.round(size * 0.5) + 60}" text-anchor="middle" font-family="Tilt Neon, Arial, sans-serif" font-size="54" letter-spacing="10" fill="#ffe0ee" stroke="#ff5fa2" stroke-width="2" filter="url(#glow)">${esc(sub.toUpperCase())}</text>
</svg>`;
}

function litDraft(s = lit) {
  const ind = IND[s.trade] || INDUSTRIES[0]; const t = LIT_UP[ind.slug] || LIT_UP.plumbing;
  const name = s.name || "Your business"; const town = s.town || "Austin";
  const base = {
    tagline: t.tag,
    headline: `${name} ${t.story}`,
    why: `Local reporters often look for a useful, seasonal tip from someone in ${town} who does the work. Every fact has to be true.`,
    greeting: `Hi, thanks for calling ${name}. I'm an AI assistant, and this call is recorded. I can help with ${t.ask}, or take a message so a person calls you back. What's going on?`,
    post: `We're ${name}, ${ind.name.toLowerCase()} in ${town}. ${t.tag} Got a question about ${t.ask}? Ask us, and a person on our team will get back to you.`,
  };
  const ai = lit.ai[`${s.name}|${s.trade}|${s.town}`];
  if (!ai) return { ...base, src: "rules" };
  const ok = (k, extra = () => true) => typeof ai[k] === "string" && ai[k].trim() && ai[k].length < 420 && !LIT_BANNED.test(ai[k]) && extra(ai[k]);
  return {
    tagline: ok("tagline") ? ai.tagline.trim() : base.tagline,
    headline: ok("headline") ? ai.headline.trim() : base.headline,
    why: ok("why") ? ai.why.trim() : base.why,
    greeting: ok("greeting", (s) => /\bAI\b/.test(s) && /record/i.test(s)) ? ai.greeting.trim() : base.greeting,
    post: ok("post") ? ai.post.trim() : base.post,
    src: "ai",
  };
}

// v18: the home page's live builder. Type a name and a sample website, search profile, phone greeting
// and news angle are sketched, designed, built and switched on in front of you. Until someone types,
// it cycles through three fictional samples (with a pause button). Nothing is sent or saved.
lit.look ??= "clean";
lit.dev ??= "desktop";
const BUILD_AT = [0, 650, 1300, 1950];
const askItems = (ask) => ask.split(/,\s*|\s+or\s+/).map((x) => x.trim().replace(/^(an?|the)\s+/i, "")).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");

function bldView(s) {
  const ind = IND[s.trade] || INDUSTRIES[0]; const t = LIT_UP[ind.slug] || LIT_UP.plumbing; const d = litDraft(s);
  const name = s.name || "Your business"; const town = s.town || "Austin";
  return { ind, t, d, name, town, initial: ([...name.replace(/^the\s+/i, "")][0] || "Y").toUpperCase(), url: s.demo || !s.name ? "example.com" : `${slugify(s.name).replace(/-/g, "")}.com` };
}
function bldSite(v) {
  return `<div class="bw-bar"><i></i><i></i><i></i><span class="bw-url"><span class="bw-lock"></span><span data-b-url>${esc(v.url)}</span></span><span class="bw-live"><i></i>Live</span></div>
    <div class="bld-site">
      <div class="bs-nav"><b class="bs-logo bx"><span class="bs-mono" data-b-mono>${esc(v.initial)}</span><span data-b-name>${esc(v.name)}</span></b><span class="bs-links bx">${BUILDER.nav.map((x) => `<span>${esc(x)}</span>`).join("")}</span><span class="bs-call bx">${icon("phone")}${esc(BUILDER.ctas[0])}</span></div>
      <div class="bs-hero"><div class="bs-copy"><small class="bx" data-b-where>${esc(v.ind.name)} · ${esc(v.town)}</small><span class="bx bs-tag" data-b-tag>${esc(v.d.tagline)}</span><p class="bx">${esc(fill(BUILDER.askLine, { ask: v.t.ask }))}</p><div class="bs-btns bx"><span>${esc(BUILDER.ctas[0])}</span><span>${esc(BUILDER.ctas[1])}</span></div></div>
        <div class="bs-img bx">${photo(v.ind.photo, { sizes: "(max-width: 860px) 60vw, 340px", decor: true })}</div></div>
      <div class="bs-tiles">${askItems(v.t.ask).map((x, i) => `<span class="bx" style="--d:${i}"><i>${String(i + 1).padStart(2, "0")}</i>${esc(x)}</span>`).join("")}</div>
      <div class="bs-rev bx">${icon("chat")}<span>${esc(BUILDER.reviews)}</span></div>
      <div class="bs-chat"><span class="ai">AI</span><span data-b-chat>${esc(fill(BUILDER.chat, { ask: v.t.ask }))}</span></div>
    </div>`;
}
function bldCards(v) {
  return `<article class="bld-card bld-prof"><p class="bc-l">Search profile <span class="tag">Sample</span></p><div class="bc-img">${photo(v.ind.photo, { sizes: "260px", decor: true })}</div><b data-b-name>${esc(v.name)}</b><span class="bc-sub"><span class="open">Open</span> · <span data-b-where2>${esc(v.ind.name)} · ${esc(v.town)}</span></span><div class="mk-acts">${["Call", "Directions", "Website"].map((x) => `<span class="mk-b soft">${x}</span>`).join("")}</div><small>${esc(BUILDER.profileNote)}</small></article>
    <article class="bld-card bld-call"><p class="bc-l">${icon("phone")} What callers hear <span class="tag">Sample</span></p><div class="lu-wave" aria-hidden="true">${"<i></i>".repeat(14)}</div><p class="bc-say"><span class="sr" data-b-say-sr>${esc(v.d.greeting)}</span><span aria-hidden="true" data-b-say>${esc(v.d.greeting)}</span></p><div class="bc-foot"><button type="button" class="bc-hear" data-b-hear hidden>${icon("volume")}Hear it</button><small>${esc(BUILDER.callNote)}</small></div></article>
    <article class="bld-card bld-news"><div class="mast"><span>THE LOCAL PAGE</span><span>SAMPLE</span></div><h3 data-b-head>${esc(v.d.headline)}</h3><small>${esc(BUILDER.newsNote)}</small></article>`;
}

function litSignBlock() {
  const s = { ...lit, demo: false };
  return `<section class="panel p-ink lit-sec bld" aria-labelledby="lit-h"><div class="wrap">
    <div class="bld-head rv"><span class="pill">${icon("bulb")} ${esc(BUILDER.pill)}</span><h2 class="d-l" id="lit-h">${esc(BUILDER.title)} <span class="neon-word">${esc(BUILDER.titleLit)}</span></h2><p class="lead">${esc(BUILDER.lead)}</p></div>
    <div class="bld-grid">
      <form class="bld-ctl lit-form" data-lit-form>
        <label class="bld-f"><span>Business or artist name</span><input class="field" id="lit-name" data-lit-in maxlength="40" placeholder="Your business name" autocomplete="organization" value="${esc(lit.name)}"></label>
        <label class="bld-f"><span>What you do</span><select class="field" data-b-trade>${INDUSTRIES.map((i) => `<option value="${i.slug}"${i.slug === lit.trade ? " selected" : ""}>${esc(i.name)}</option>`).join("")}</select></label>
        <fieldset class="bld-looks"><legend>Website look</legend><div class="opts">${BUILDER.looks.map(([k, l]) => `<button type="button" data-b-look="${k}" aria-pressed="${k === lit.look}">${esc(l)}</button>`).join("")}</div></fieldset>
        <fieldset class="bld-looks bld-devs"><legend>Preview on</legend><div class="opts">${BUILDER.devices.map(([k, l]) => `<button type="button" data-b-dev="${k}" aria-pressed="${k === lit.dev}">${icon(k === "phone" ? "phone" : "globe")}${esc(l)}</button>`).join("")}</div></fieldset>
        <div class="lit-wall bld-sign" aria-hidden="true"><div class="sign" data-lit-sign>${signHtml(lit.name, lit.town)}</div><span class="wall-plug"></span></div>
        <ol class="bld-steps" data-b-steps aria-label="Build steps">${BUILDER.steps.map((x, i) => `<li data-s="${i}"><i>${i + 1}</i>${esc(x)}</li>`).join("")}</ol>
        <div class="row">${btn("Build it", null, { v: "neon", attrs: 'type="submit"' }).replace('type="button" ', "")}${btn("Let our AI write it", null, { v: "ghost", attrs: "data-b-ai hidden", tile: false })}<button type="button" class="pause-chip" data-b-pause>${icon("pause")}<span>Pause</span></button></div>
        <p class="fine bld-msg" data-b-msg aria-live="polite"></p>
      </form>
      <div class="bld-stage s0" data-bld-stage data-look="${esc(lit.look)}" data-dev="${esc(lit.dev)}" role="group" aria-label="Sample build">
        <p class="bld-demo" data-b-demo hidden><span class="tag">Fictional sample</span></p>
        <div class="bld-win" aria-hidden="true" data-b-win>${bldSite(bldView(s))}</div>
        <div class="bld-cards" data-b-cards>${bldCards(bldView(s))}</div>
      </div>
    </div>
    <div class="row bld-foot">${btn("Make it real: build my plan", "#/start", { v: "neon", size: "l" })}${arrowLink("Open the full studio", "#/tools/lit-up", "data-lit-studio")}</div>
    <p class="fine">${esc(BUILDER.fine)}</p>
  </div></section>`;
}

function wireLitSign(root) {
  const form = $("[data-lit-form]", root); if (!form) return null;
  const input = $("[data-lit-in]", form); const sign = $("[data-lit-sign]", root); const stage = $("[data-bld-stage]", root);
  const steps = $$("[data-b-steps] li", root); const msg = $("[data-b-msg]", root); const pauseBtn = $("[data-b-pause]", root);
  const demoTag = $("[data-b-demo]", root);
  let demo = !lit.name; let demoAt = 0; let timers = []; let stopType = () => {}; let t = null; let ctl = null; let built = false;
  const state = () => (demo ? { ...BUILDER.demo[demoAt], town: "Austin", demo: true } : { ...lit, demo: false });

  const setStep = (n) => {
    [1, 2, 3].forEach((k) => stage.classList.toggle(`s${k}`, n >= k)); stage.classList.toggle("s0", n === 0);
    steps.forEach((li, k) => { li.classList.toggle("on", k === n); li.classList.toggle("done", k < n); });
  };
  const run = (from = 0) => {
    timers.forEach(clearTimeout); timers = []; stopType();
    if (motionOff()) { setStep(3); return; }
    setStep(from);
    BUILD_AT.forEach((at, n) => {
      if (n <= from) return;
      timers.push(setTimeout(() => {
        setStep(n);
        if (n === 3) stopType = typeInto($("[data-b-say]", stage), litDraft(state()).greeting, 1700, { motionOff });
      }, at - BUILD_AT[from]));
    });
  };
  // A new trade or look redraws the whole stage; a new name only rewrites the words in place.
  const paint = () => {
    const s = state(); const v = bldView(s);
    stage.dataset.look = s.look || "clean";
    $("[data-b-win]", stage).innerHTML = bldSite(v);
    $("[data-b-cards]", stage).innerHTML = bldCards(v);
    demoTag.hidden = !s.demo;
    // While the samples play, the controls show what each sample is made of.
    $("[data-b-trade]", form).value = s.trade;
    $$("[data-b-look]", form).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.bLook === s.look)));
    wireHear();
  };
  const words = () => {
    const v = bldView(state());
    $$("[data-b-name]", stage).forEach((e) => { e.textContent = v.name; });
    $("[data-b-mono]", stage).textContent = v.initial; $("[data-b-url]", stage).textContent = v.url;
    $("[data-b-tag]", stage).textContent = v.d.tagline; $("[data-b-head]", stage).textContent = v.d.headline;
    stopType(); $("[data-b-say]", stage).textContent = v.d.greeting; $("[data-b-say-sr]", stage).textContent = v.d.greeting;
  };
  const wireHear = () => getTts().then((tts) => {
    const b = $("[data-b-hear]", stage); if (!tts || !b) return;
    b.hidden = false;
    b.addEventListener("click", async () => {
      msg.textContent = "Playing the greeting in a computer voice.";
      try { await tts.speak(litDraft(state()).greeting, { voice: "airy" }); msg.textContent = ""; } catch (e) { msg.textContent = e?.code === "rate_limited" ? "One moment, then try again." : ""; }
    });
  });
  const rot = autoRotate(BUILDER.demo.length, (i) => { if (!demo) return; demoAt = i; paint(); run(1); }, pauseBtn, 6500);
  // Ending the samples keeps the trade and look on screen, so the visitor's name lands on what they were watching.
  const endDemo = () => {
    if (!demo) return;
    const d = BUILDER.demo[demoAt]; lit.trade = d.trade; lit.look = d.look;
    demo = false; rot.stop(); pauseBtn.hidden = true;
  };
  if (!demo) { rot.stop(); pauseBtn.hidden = true; }

  input.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      lit.name = input.value.trim(); if (lit.name) plan.name = lit.name;
      sign.innerHTML = signHtml(lit.name, lit.town);
      if (demo && lit.name) { endDemo(); paint(); run(1); } else if (!demo) words();
    }, 120);
  });
  $("[data-b-trade]", form).addEventListener("change", (e) => { endDemo(); lit.trade = e.target.value; paint(); run(1); });
  $$("[data-b-look]", form).forEach((b) => b.addEventListener("click", () => { endDemo(); lit.look = b.dataset.bLook; paint(); run(1); }));
  // The preview size is a viewing choice: it morphs the frame and leaves the samples running.
  $$("[data-b-dev]", form).forEach((b) => b.addEventListener("click", () => {
    lit.dev = b.dataset.bDev; stage.dataset.dev = lit.dev;
    $$("[data-b-dev]", form).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  form.addEventListener("submit", (e) => { e.preventDefault(); lit.name = input.value.trim(); if (lit.name) plan.name = lit.name; endDemo(); paint(); run(0); });
  getSample().then((smp) => {
    const b = $("[data-b-ai]", form); if (!smp || !b) return;
    b.hidden = false;
    b.addEventListener("click", async () => {
      lit.name = input.value.trim(); endDemo();
      ctl?.abort(); ctl = new AbortController(); msg.textContent = "Our AI is writing...";
      const r = await litWriteAI(ctl.signal);
      if (r === "ok") { words(); run(2); msg.textContent = litDraft().src === "ai" ? "AI drafts. Check every fact before you use any of it." : "Back to the starting lines."; }
      else if (r === "busy") msg.textContent = "Our AI is busy. Try again in a minute.";
      else if (r === "error") msg.textContent = "Our AI couldn't write this right now, so these are the starting lines.";
    });
  });
  paint();
  // The first build plays when the stage scrolls into view.
  const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => {
    if (built || !en[en.length - 1].isIntersecting) return; built = true; io.disconnect(); run(0);
  }, { threshold: 0.3 }) : null;
  if (io) io.observe(stage); else { built = true; run(0); }
  return () => { clearTimeout(t); timers.forEach(clearTimeout); stopType(); io?.disconnect(); rot.stop(); ctl?.abort(); getTts().then((x) => x?.stop?.()); };
}

// Asks our AI for fresh lines for the current name, trade and town. litDraft() swaps any line that breaks a rule back.
// Returns "ok", "none" (no AI in this view), "busy", "error" or "aborted".
async function litWriteAI(signal) {
  const smp = await getSample();
  if (!smp) return "none";
  const ind = IND[lit.trade] || INDUSTRIES[0]; const key = litKey();
  const prompt = `You write short draft marketing lines for a small local business. Business: "${lit.name || "a local business"}". Trade: ${ind.name}. Town: ${lit.town || "Austin"}, Texas.
Return only a JSON object with these string fields:
- tagline: under 8 words.
- headline: a local news headline under 16 words that starts with the business name and offers a useful, seasonal tip. Use [brackets] for any fact the owner must supply.
- why: one sentence on why a local reporter might care.
- greeting: under 45 words. What an after-hours AI phone assistant says when it answers. It must say it is an AI assistant and that the call is recorded, offer to take a message so a person calls back, and never quote prices or promise times.
- post: a friendly first social post under 40 words.
Rules for every field: no prices, numbers, percentages, statistics, awards, rankings, guarantees or superlatives. Don't invent facts, names, reviews or quotes. Plain words.`;
  const opts = { signal, modelTier: "quick", cache: false };
  try {
    const out = smp.json ? await smp.json(prompt, opts) : JSON.parse((await smp(prompt, opts)).text.replace(/^[^{]*/, "").replace(/[^}]*$/, ""));
    lit.ai[key] = out && typeof out === "object" ? out : null;
    return "ok";
  } catch (e) {
    if (e?.name === "AbortError") return "aborted";
    return e?.code === "rate_limited" ? "busy" : "error";
  }
}

// ---------------------------------------------------------------- v19: one night, scroll by scroll (home)
// A pinned stage: scrolling moves the clock from 9:02 p.m. to the morning after, swaps the phone screen,
// sets the moon and raises the sun. Under reduced motion it's a plain list.
// The app each phone screen pretends to be. Labels only.
const NITE_APPS = { answer: "Search", site: "Browser", call: "Phone", notify: "Alerts", job: "Jobs", review: "Mail" };
function nightStory() {
  const S = NINE_PM.steps;
  return `<section class="panel p-ink nite" data-nite aria-labelledby="nite-h" style="--n:${S.length}">
    <div class="nite-track"><div class="nite-stick">
      <div class="nite-sky" aria-hidden="true"><i class="nite-stars"></i><i class="nite-moon"></i><i class="nite-sun"></i><i class="nite-glow"></i></div>
      <div class="wrap nite-grid">
        <div class="nite-copy">
          <span class="pill">${icon("play")} ${esc(NIGHT_STORY.pill)}</span>
          <h2 class="d-l" id="nite-h">${esc(NIGHT_STORY.title)} <span class="neon-word">${esc(NIGHT_STORY.titleLit)}</span></h2>
          <p class="nite-lead">${esc(NIGHT_STORY.lead)}</p>
          <p class="nite-clock" aria-hidden="true"><b data-nite-time>${esc(S[0].time)}</b></p>
          <ol class="nite-steps">${S.map((s, i) => `<li class="nite-step${i === 0 ? " on" : ""}" data-nite-step="${i}"${i === 0 ? ' aria-current="step"' : ""}>
            <span class="nite-when">${esc(s.time)}</span><h3 class="h-s">${esc(s.t)}</h3>
            <p><b>${esc(NINE_PM.views[0][1])}:</b> ${esc(s.homeowner)}</p>
            <p class="nite-owner"><b>${esc(NINE_PM.views[1][1])}:</b> ${esc(s.owner)}</p></li>`).join("")}</ol>
          <div class="nite-ticks">${S.map((s, i) => `<button type="button" data-nite-go="${i}" aria-label="${esc(`Jump to ${s.time}: ${s.t}`)}"${i === 0 ? ' aria-current="step"' : ""}><i></i></button>`).join("")}</div>
          <p class="fine nite-fine">${esc(NIGHT_STORY.fine)} ${arrowLink(NIGHT_STORY.more, "#/nine-pm")}</p>
        </div>
        <div class="nite-stage" aria-hidden="true"><div class="nite-phone" data-nite-phone><span class="nite-notch"></span>${S.map((s, i) => `<div class="nite-screen${i === 0 ? " on" : ""}${["call", "notify"].includes(s.mock) ? " dark" : ""}" data-nite-screen="${i}"><div class="ns-bar"><b>${/^\d/.test(s.time) ? esc(s.time.replace(/\s*[ap]\.m\./, "")) : ""}</b><span><i></i><i></i><i></i></span></div><p class="ns-app">${esc(NITE_APPS[s.mock] || "Sample")}</p>${s.mock === "call" ? mocks.rec(NIGHT_STORY.callTime) : s.mock === "notify" ? mocks.notify(NIGHT_STORY.alerts) : mockFor(s.mock)}<span class="ns-home"></span></div>`).join("")}</div></div>
      </div>
    </div></div>
  </section>`;
}
function wireNight(root) {
  const sec = $("[data-nite]", root); if (!sec) return null;
  const track = $(".nite-track", sec); const steps = $$("[data-nite-step]", sec); const screens = $$("[data-nite-screen]", sec);
  const ticks = $$("[data-nite-go]", sec); const time = $("[data-nite-time]", sec); const phone = $("[data-nite-phone]", sec);
  const n = steps.length; let at = 0; let raf = 0;
  const show = (i) => {
    if (i === at) return; at = i;
    steps.forEach((s, k) => { s.classList.toggle("on", k === i); if (k === i) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); });
    ticks.forEach((t, k) => { if (k === i) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current"); t.classList.toggle("done", k < i); });
    screens.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); });
    time.textContent = NINE_PM.steps[i].time;
    [time, phone].forEach((el) => { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); });
  };
  const span = () => track.offsetHeight - innerHeight;
  const update = () => {
    raf = 0;
    const still = motionOff();
    sec.classList.toggle("static", still);
    if (still) { sec.style.setProperty("--p", "0"); return; }
    const p = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / Math.max(1, span())));
    sec.style.setProperty("--p", p.toFixed(3));
    show(Math.min(n - 1, Math.floor(p * n)));
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
  ticks.forEach((t, i) => t.addEventListener("click", () => {
    const top = scrollY + track.getBoundingClientRect().top + ((i + 0.5) / n) * span();
    scrollTo({ top, behavior: motionOff() ? "auto" : "smooth" });
  }));
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  const mo = new MutationObserver(ask); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  update();
  return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); mo.disconnect(); };
}

// ---------------------------------------------------------------- v18: hero helpers
// Each character is its own span so the headline switches on like a sign; the plain text is there for screen readers.
const igniteText = (s) => `<span class="sr">${esc(s)}</span><span class="ignite" aria-hidden="true">${[...s].map((ch, i) => (ch === " " ? " " : `<span style="--i:${i}">${esc(ch)}</span>`)).join("")}</span>`;
function austinNow() {
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(now)) % 24;
  const bits = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(now).map((x) => [x.type, x.value]));
  const time = `${bits.hour}:${bits.minute} ${/^p/i.test(bits.dayPeriod || "") ? "p.m." : "a.m."}`;
  const line = [...AUSTIN_NOW].reverse().find(([h]) => hour >= h)?.[1] || AUSTIN_NOW[0][1];
  return { time, line };
}
const austinNowHtml = () => { const n = austinNow(); return `<span data-now-t><b>${esc(n.time)}</b> ${esc(n.line)}</span>`; };
function wireAustinNow(root) {
  const el = $("[data-now]", root); if (!el) return null;
  const tick = () => { const t = $("[data-now-t]", el); if (t) t.outerHTML = austinNowHtml(); };
  const id = setInterval(tick, 30000);
  return () => clearInterval(id);
}

function litCards(d) {
  const ind = IND[lit.trade] || INDUSTRIES[0]; const name = lit.name || "Your business"; const town = lit.town || "Austin";
  const tag = d.src === "ai" ? '<span class="tag tag-built">AI draft</span>' : '<span class="tag">Starting line</span>';
  return `<article class="lu-card lu-tag"><p class="label">Tagline ${tag}</p><b class="lu-big">${esc(d.tagline)}</b><small>${esc(name)} · ${esc(town)}</small></article>
  <article class="lu-card lu-press"><p class="label">Local news angle ${tag}</p><div class="mast"><span>THE LOCAL PAGE</span><span>SAMPLE</span></div><h3>${esc(d.headline)}</h3><p>${esc(d.why)}</p><small class="fine">Sample headline. Editors decide what runs.</small></article>
  <article class="lu-card lu-prof"><p class="label">Google profile <span class="tag">Sample</span></p><div class="lu-pimg">${photo(ind.photo, { sizes: "360px", decor: true })}</div><b>${esc(name)}</b><span class="lu-psub"><span class="open">Open</span> · ${esc(ind.name)} · ${esc(town)}</span><div class="mk-acts">${["Call", "Directions", "Website"].map((x) => `<span class="mk-b soft">${x}</span>`).join("")}</div><small class="fine">Your real hours, photos and reviews go here.</small></article>
  <article class="lu-card lu-call"><p class="label">What callers hear ${tag}</p><div class="lu-wave" aria-hidden="true">${"<i></i>".repeat(16)}</div><p class="lu-say">"${esc(d.greeting)}"</p><small class="fine">It always says it's an AI and that the call is recorded. It never calls or texts anyone first.</small></article>
  <article class="lu-card lu-post"><p class="label">First post ${tag}</p><div class="mk-who"><span class="av">${esc((name[0] || "Y").toUpperCase())}</span><span><b>${esc(name)}</b><small>Draft · waiting for your OK</small></span></div><p>${esc(d.post)}</p></article>`;
}

function litUpPage() {
  return {
    title: "Your business, lit up", dark: true,
    html: `<section class="panel p-ink page-hero lu-hero"><div class="wrap"><a class="crumb" href="#/tools">${icon("back")}Free tools</a><span class="pill" style="justify-self:start">${icon("bulb")} Rule-based, with optional AI</span><h1 class="d-xl" style="color:#fff">Your business, <span class="neon-word">lit up.</span></h1><p class="lead">Your name in lights, a tagline, a local news angle, a profile card, a first post and the greeting your callers would hear. Change anything and it all redraws.</p></div></section>
    <section class="sec lu" style="padding-top:20px"><div class="wrap">
      <div class="lu-studio">
        <form class="tool-box lu-ctl" data-lu-form>
          <label style="display:grid;gap:6px;font-weight:600">Business or artist name<input class="field" data-lu-name maxlength="40" placeholder="Example Plumbing Co." autocomplete="organization" value="${esc(lit.name)}"></label>
          <label style="display:grid;gap:6px;font-weight:600">What you do<select class="field" data-lu-trade>${INDUSTRIES.map((i) => `<option value="${i.slug}"${i.slug === lit.trade ? " selected" : ""}>${esc(i.name)}</option>`).join("")}</select></label>
          <label style="display:grid;gap:6px;font-weight:600">Town<input class="field" data-lu-town maxlength="30" value="${esc(lit.town)}" autocomplete="address-level2"></label>
          <fieldset class="lu-goals"><legend>What matters most right now?</legend><div class="opts">${LIT_GOALS.map((g) => `<button type="button" data-lu-goal="${g.key}" aria-pressed="${g.key === lit.goal}">${esc(g.label)}</button>`).join("")}</div></fieldset>
          <div class="row">${btn("Write it with our AI", null, { v: "neon", attrs: 'data-lu-ai data-ai-off="Our AI is off here"' })}${btn("Hear the greeting", null, { v: "ink", attrs: "data-lu-hear" })}</div>
          <p class="fine" data-lu-note style="margin:0">Starting lines come from simple rules. Our AI can write fresh ones. Check every fact before you use any of it.</p>
        </form>
        <div class="lit-wall lu-wall" aria-hidden="true"><div class="sign" data-lu-sign></div><span class="wall-plug"></span></div>
      </div>
      <h2 class="sr">What it drew for your business</h2>
      <div class="lu-cards" data-lu-cards></div>
      <div class="lu-plan" data-lu-plan></div>
      <div class="row" style="margin-top:22px">${btn("Save the sign", null, { v: "soft", size: "l", attrs: "data-lu-save hidden" })}${btn("Copy the words", null, { v: "soft", size: "l", attrs: "data-lu-copy" })}${btn("Make it real: build my plan", "#/start", { v: "neon", size: "l" })}</div>
      <p class="fine" data-lu-msg aria-live="polite"></p>
    </div></section>
    ${ctaBlock({ title: ["Like what you see?", "We'll build the real thing."], photoName: "neon-maker" })}`,
    mount: wireLitUp,
  };
}
function wireLitUp(root) {
  const f = $("[data-lu-form]", root); const sign = $("[data-lu-sign]", root); const cards = $("[data-lu-cards]", root);
  const note = $("[data-lu-note]", root); const msg = $("[data-lu-msg]", root);
  let ctl = null; let t = null; let signKey = null;
  const draw = () => {
    const d = litDraft(); const k = `${lit.name}|${lit.town}`;
    if (k !== signKey) { sign.innerHTML = signHtml(lit.name, lit.town); signKey = k; }
    cards.innerHTML = litCards(d);
    $("[data-lu-plan]", root).innerHTML = litPlan();
    return d;
  };
  const read = () => { lit.name = $("[data-lu-name]", f).value.trim(); lit.town = $("[data-lu-town]", f).value.trim(); lit.trade = $("[data-lu-trade]", f).value; };
  f.addEventListener("submit", (e) => e.preventDefault());
  f.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { read(); draw(); }, 140); });
  f.addEventListener("change", () => { read(); draw(); });
  $$("[data-lu-goal]", f).forEach((b) => b.addEventListener("click", () => { lit.goal = b.dataset.luGoal; $$("[data-lu-goal]", f).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); read(); draw(); }));
  $("[data-lu-ai]", f).addEventListener("click", async () => {
    read();
    if (!(await getSample())) { note.textContent = "Our AI isn't available in this view, so these are the rule-based starting lines."; return; }
    ctl?.abort(); ctl = new AbortController(); note.textContent = "Our AI is writing...";
    const r = await litWriteAI(ctl.signal);
    if (r === "ok") {
      const d = draw();
      note.textContent = d.src === "ai" ? "AI drafts. Check every fact before you use any of it. Any line that broke our rules was swapped back to a starting line." : "Back to the starting lines.";
    } else if (r === "busy") note.textContent = "Our AI is busy. Try again in a minute.";
    else if (r === "error") note.textContent = "Our AI couldn't write this right now, so these are the starting lines.";
  });
  $("[data-lu-hear]", f).addEventListener("click", async () => {
    const tts = await getTts();
    if (!tts) { msg.textContent = "Voice isn't available in this view. The greeting is written on the card."; return; }
    msg.textContent = "Playing the greeting in a computer voice.";
    try { await tts.speak(litDraft().greeting, { voice: "airy" }); msg.textContent = ""; }
    catch (e) { msg.textContent = e?.code === "rate_limited" ? "One moment, then try again." : ""; }
  });
  $("[data-lu-copy]", root).addEventListener("click", async () => {
    const d = litDraft();
    const text = [`${lit.name || "Your business"} · drafts from ${BRAND.name}`, "Drafts only. Check every fact before you use any of it.", "", `Tagline: ${d.tagline}`, `News angle: ${d.headline}`, `Why it might work: ${d.why}`, `Phone greeting: ${d.greeting}`, `First post: ${d.post}`].join("\n");
    try { await navigator.clipboard.writeText(text); msg.textContent = "Copied."; }
    catch { msg.textContent = "Copying isn't allowed here. Select the words on the cards instead."; }
  });
  getDownloads().then((dl) => {
    const b = $("[data-lu-save]", root); if (!dl || !b) return;
    b.hidden = false;
    b.addEventListener("click", async () => {
      try { await dl.save({ filename: `${slugify(lit.name || "your-name")}-neon-sign.svg`, data: signSvg(lit.name || "Your name here", lit.town || "Austin") }); msg.textContent = "Saved."; }
      catch (e) { msg.textContent = saveError(e); }
    });
  });
  draw();
  return () => { clearTimeout(t); ctl?.abort(); getTts().then((x) => x?.stop?.()); };
}

// ---------------------------------------------------------------- review quote card
const qc = { text: "", who: "", src: QUOTE_SOURCES[0], biz: "", style: "neon" };
const QC_STYLES = {
  neon: { bg: "#0e1430", mark: "#ffd23f", ink: "#ffffff", mute: "#c9cde3", bar: "#ffd23f" },
  paper: { bg: "#f6f5f1", mark: "#e0b400", ink: "#0e1430", mute: "#5a6180", bar: "#ffd23f" },
  sun: { bg: "#ffd23f", mark: "#0e1430", ink: "#0e1430", mute: "#3a3f5c", bar: "#0e1430" },
};
function wrapLines(text, max) {
  const lines = []; let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (cur && `${cur} ${w}`.length > max) { lines.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}
// One SVG for both the preview and the saved file. Only the saved file carries the font import.
function quoteSvg(forFile) {
  const s = QC_STYLES[qc.style] || QC_STYLES.neon;
  const text = qc.text.trim() || "Paste a real review to see it here.";
  const [fs, max] = text.length <= 90 ? [68, 24] : text.length <= 160 ? [56, 29] : text.length <= 240 ? [46, 36] : [38, 44];
  const lines = wrapLines(text, max).slice(0, 12); const lh = Math.round(fs * 1.22);
  const start = 560 - Math.round(((lines.length - 1) * lh) / 2);
  const by = `— ${qc.who.trim() || "A customer"} · ${qc.src}`; const biz = qc.biz.trim() || "Your business";
  const font = "Instrument Sans, Helvetica, Arial, sans-serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080" role="img" aria-label="${esc(`Review card for ${biz}`)}">
${forFile ? `<defs><style>@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wdth,wght@75..100,400..700&amp;display=swap');</style></defs>` : ""}
<rect width="1080" height="1080" fill="${s.bg}"/>${qc.style === "neon" ? `<circle cx="930" cy="150" r="430" fill="${s.mark}" opacity="0.08"/>` : ""}<rect y="1048" width="1080" height="32" fill="${s.bar}"/>
<text x="72" y="300" font-family="Georgia, serif" font-size="300" fill="${s.mark}">“</text>
<text font-family="${font}" font-weight="600" font-size="${fs}" fill="${s.ink}">${lines.map((l, i) => `<tspan x="90" y="${start + i * lh}">${esc(l)}</tspan>`).join("")}</text>
<text x="90" y="${start + (lines.length - 1) * lh + 80}" font-family="${font}" font-size="32" fill="${s.mute}">${esc(by)}</text>
<text x="90" y="968" font-family="${font}" font-weight="700" font-size="40" fill="${s.ink}">${esc(biz)}</text>
<text x="90" y="1012" font-family="${font}" font-size="26" fill="${s.mute}">Shared with the customer's OK</text>
</svg>`;
}
function quoteCardBody() {
  const field = (label, inner) => `<label style="display:grid;gap:6px;font-weight:600">${label}${inner}</label>`;
  return `<div class="qc">
    <div class="tool-box qc-in" data-qc>
      ${field("The review, word for word", `<textarea class="field" data-qc-text rows="5" maxlength="320" placeholder="Paste a real review a customer left you.">${esc(qc.text)}</textarea>`)}
      <div class="qc-two">${field("Who said it", `<input class="field" data-qc-who maxlength="40" placeholder="First name and last initial" value="${esc(qc.who)}" autocomplete="off">`)}
        ${field("Where they said it", `<select class="field" data-qc-src>${QUOTE_SOURCES.map((x) => `<option${x === qc.src ? " selected" : ""}>${esc(x)}</option>`).join("")}</select>`)}</div>
      ${field("Your business name", `<input class="field" data-qc-biz maxlength="40" placeholder="Example Plumbing Co." autocomplete="organization" value="${esc(qc.biz || plan.name)}">`)}
      <div><p class="label" style="margin-bottom:8px">Style</p><div class="opts" data-qc-style>${[["neon", "Neon night"], ["paper", "Paper"], ["sun", "Lamp yellow"]].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${qc.style === v}">${l}</button>`).join("")}</div></div>
      <div class="qc-rules"><label class="check-row"><input type="checkbox" data-qc-ok><span>This is a real review from a real customer, copied word for word.</span></label><label class="check-row"><input type="checkbox" data-qc-ok><span>I have their OK to share it, with or without their name.</span></label></div>
      <div class="row">${btn("Save the card", null, { v: "neon", size: "l", attrs: "data-qc-save hidden disabled" })}</div>
      <p class="fine" data-qc-msg aria-live="polite" style="margin:0">Nothing is uploaded. The card is made right on this page.</p>
    </div>
    <div class="qc-out"><div class="qc-prev" data-qc-prev></div>
      <div class="note qc-note"><b>The rules we follow, and you should too</b><ul class="ticks">${["Only real reviews from real customers. Never write one yourself, or have staff post them.", "Copy it word for word. Don't trim it to change what it means.", "Never pay, discount or gift anyone for a review.", "Share the good and answer the bad. Don't hide honest complaints."].map((x) => `<li>${icon("check")}<span>${x}</span></li>`).join("")}</ul><p class="fine" style="margin:0">A 2024 federal rule bans fake reviews and testimonials. Plain-words summary, not legal advice.</p>${arrowLink("Read the reviews guide", "#/guides/asking-for-reviews")}</div>
    </div>
  </div>`;
}
function wireQuoteCard(root) {
  const box = $("[data-qc]", root); const prev = $("[data-qc-prev]", root); const msg = $("[data-qc-msg]", root); const save = $("[data-qc-save]", root);
  const oks = $$("[data-qc-ok]", box);
  const sync = () => {
    qc.text = $("[data-qc-text]", box).value; qc.who = $("[data-qc-who]", box).value; qc.src = $("[data-qc-src]", box).value; qc.biz = $("[data-qc-biz]", box).value;
    prev.innerHTML = quoteSvg(false);
    save.disabled = !(qc.text.trim() && oks.every((b) => b.checked));
  };
  box.addEventListener("input", sync); box.addEventListener("change", sync);
  $$("[data-qc-style] button", box).forEach((b) => b.addEventListener("click", () => {
    qc.style = b.dataset.v; $$("[data-qc-style] button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sync();
  }));
  getDownloads().then((dl) => {
    if (!dl) { msg.textContent = "Saving isn't available in this view. Take a screenshot of the card instead."; return; }
    save.hidden = false;
    save.addEventListener("click", async () => {
      if (save.disabled) return;
      try { await dl.save({ filename: `${slugify(qc.biz || "review")}-review-card.svg`, data: quoteSvg(true) }); msg.textContent = "Saved."; }
      catch (e) { msg.textContent = saveError(e); }
    });
    // Social sites take PNG, not SVG. In a plain browser we draw the card at 1080 x 1080 and save that too.
    if (dl === browserSaver) {
      const png = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-ink btn-l", innerHTML: `<span>Save as PNG</span><span class="tile">${icon("arrow")}</span>` });
      save.after(png);
      const syncPng = () => { png.disabled = save.disabled; };
      new MutationObserver(syncPng).observe(save, { attributes: true, attributeFilter: ["disabled"] }); syncPng();
      png.addEventListener("click", async () => {
        if (png.disabled) return;
        try {
          const url = URL.createObjectURL(new Blob([quoteSvg(false)], { type: "image/svg+xml" }));
          const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
          const cv = Object.assign(document.createElement("canvas"), { width: 1080, height: 1080 });
          cv.getContext("2d").drawImage(img, 0, 0, 1080, 1080); URL.revokeObjectURL(url);
          const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
          const a2 = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${slugify(qc.biz || "review")}-review-card.png` });
          document.body.append(a2); a2.click(); a2.remove(); setTimeout(() => URL.revokeObjectURL(a2.href), 4000);
          msg.textContent = "Saved as PNG.";
        } catch { msg.textContent = "Couldn't make the PNG here. The SVG works everywhere that takes SVG."; }
      });
    }
  });
  sync();
}

// ---------------------------------------------------------------- words we work by
const CREDO_PHOTOS = ["neon-maker", "call-at-dusk", "web-devices", "press-desk", "voice-headset", "review-phone", "maps-street", "night-storefront", "porch-handoff", "morning-callback", "home-dusk", "austin-night"];
PAGES.credo = () => ({
  title: "Words we work by", dark: true,
  html: `<section class="panel p-ink page-hero mf-hero"><div class="wrap"><a class="crumb" href="#/about">${icon("back")}About us</a><span class="pill" style="justify-self:start">Words we work by</span><h1 class="d-xl" style="color:#fff">Twelve lines. <span class="neon-word">Hold us to them.</span></h1><p class="lead">Our own words, not client quotes. Each one links to the page where we put it into practice. If we ever break one, tell us.</p></div></section>
  <section class="sec mf" aria-label="The twelve lines"><div class="wrap"><ol class="mf-list">${CREDO.map((c, i) => `<li class="mf-item" data-mf><span class="mf-n" aria-hidden="true">${pad2(i + 1)}</span><div class="mf-body"><p class="mf-line lit-words">${litWords(c.line)}</p><p class="mf-means">${esc(c.means)}</p>${arrowLink(c.proof[0], c.proof[1])}</div><figure class="mf-ph" aria-hidden="true">${photo(CREDO_PHOTOS[i % CREDO_PHOTOS.length], { sizes: "(max-width: 760px) 1px, 30vw", decor: true })}</figure></li>`).join("")}</ol><p class="fine" style="margin-top:20px">Draft wording, pending Amy's OK.</p></div></section>
  ${crewBlock()}
  ${ctaBlock({ title: ["Hold us to every line.", "Start with one problem."] })}`,
  mount: (root) => {
    wireCrew(root);
    const items = $$("[data-mf]", root);
    if (motionOff() || !("IntersectionObserver" in window)) { items.forEach((x) => x.classList.add("on")); return null; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "-30% 0px -30% 0px" });
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  },
});

// Pointer glow on dark panels. Mouse and trackpad only; skipped when motion is reduced.
function renderGlow() {
  if (!matchMedia("(hover: hover)").matches) return;
  let raf = 0; let ev = null;
  addEventListener("pointermove", (e) => {
    ev = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; if (motionOff()) return;
      const p = ev.target?.closest?.(".p-ink"); if (!p) return;
      const r = p.getBoundingClientRect(); p.style.setProperty("--gx", `${Math.round(ev.clientX - r.left)}px`); p.style.setProperty("--gy", `${Math.round(ev.clientY - r.top)}px`);
    });
  }, { passive: true });
}

// ---------------------------------------------------------------- v17: the 9 p.m. journey, call lab, depth blocks
lit.goal ??= "calls";

// "Austin at 9 p.m.": one fictional customer, three points of view. #/nine-pm/lab jumps to the call lab.
PAGES["nine-pm"] = (parts) => ({
  title: "Austin at 9 p.m.", dark: true, anchor: ({ lab: "call-lab", sandbox: "sandbox" })[parts[1]] || null,
  html: `<section class="panel p-photo page-hero np-hero"><div class="bg">${photo("night-storefront", { decor: true, eager: true })}</div><div class="wrap"><a class="crumb" href="#/see-it-work">${icon("back")}See it work</a><span class="pill" style="justify-self:start">${icon("play")} Fictional scenario</span><h1 class="d-xl" style="color:#fff">Austin at <span class="neon">9 p.m.</span></h1><p class="lead">One customer. One problem. One connected business. Follow the same night from three points of view.</p><div class="row">${btn("Hear the sample call", null, { v: "neon", attrs: 'data-open-call="plumbing"' })}${FILM_URL ? btn("Watch the 3D film", FILM_URL, { v: "ink", attrs: FILM_EXT }) : ""}</div></div></section>
  <section class="sec np"><div class="wrap">
    <div class="head rv"><span class="pill" style="justify-self:start">Choose a point of view</span><h2 class="d-m">Same night, <span class="hl">three stories</span></h2><p class="lead">Switch views to see what the homeowner feels, what the owner sees, and what we built to make each step work.</p></div>
    <div class="np-views" role="group" aria-label="Point of view">${NINE_PM.views.map(([k, l, ic], i) => `<button type="button" data-np-view="${k}" aria-pressed="${i === 0}">${icon(ic)}${esc(l)}</button>`).join("")}</div>
    <ol class="np-line">${NINE_PM.steps.map((s, i) => `<li class="np-step rv">
      <div class="np-when"><span class="np-time">${esc(s.time)}</span><b>${esc(s.t)}</b></div>
      <div class="np-body"><p data-np-text="${i}">${esc(s.homeowner)}</p><div class="tchips">${s.products.filter((x) => PRD[x]).map((x) => `<a href="#/products/${x}">${icon(PRD[x].icon)}${esc(PRD[x].name)}</a>`).join("")}</div></div>
      <div class="np-mock" ${mockLabel(s.mock)}><span class="dotgrid"></span>${mockAny(s.mock)}</div></li>`).join("")}</ol>
    <p class="fine">Fictional scenario. Times and events are illustrative, not results from a client.</p>
  </div></section>
  <section class="sec panel p-mist np-pics"><div class="wrap">
    ${[["sink-at-nine", "9:02 p.m. The problem starts at home."], ["phone-workbench", "9:07 p.m. The request lands, quietly."], ["morning-callback", "Next morning. A person calls back."], ["porch-handoff", "After the work. One honest ask."]].map(([ph, cap]) => `<figure class="np-pic rv">${photo(ph, { sizes: "(max-width: 760px) 100vw, 50vw" })}<figcaption>${esc(cap)}</figcaption></figure>`).join("")}
  </div></section>
  ${callLabBlock()}
  ${sandboxBlock()}
  ${demoLevelsBlock()}
  ${ctaBlock({ title: ["Want your 9 p.m. to go like this?", "Let's map yours."], photoName: "night-storefront" })}`,
  mount: wireNinePm,
});

function wireNinePm(root) {
  const views = $$("[data-np-view]", root);
  views.forEach((b) => b.addEventListener("click", () => {
    views.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    NINE_PM.steps.forEach((s, i) => {
      const p = $(`[data-np-text="${i}"]`, root);
      p.textContent = s[b.dataset.npView];
      p.classList.remove("swap"); void p.offsetWidth; p.classList.add("swap");
    });
  }));
  wireLab(root);
  return wireSandbox(root);
}

// The call lab: ten hard moments for an after-hours AI line, and what the team sees after each.
function labOut(e) {
  return `<div class="lab-talk"><p class="label">On the call</p><div class="lab-line caller"><b>Caller</b><span>${esc(e.caller)}</span></div><div class="lab-line ai"><b>AI assistant</b><span>${esc(e.ai)}</span></div></div>
    <div class="lab-card"><p class="label">What the team sees</p><dl>${e.card.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><p class="lab-why">${icon("shield")}<span>${esc(e.why)}</span></p></div>`;
}
function callLabBlock() {
  return `<section class="sec panel p-ink" id="call-lab" data-labbox><div class="wrap">
    <div class="head rv"><span class="pill" style="justify-self:start">${icon("shield")} Call lab · simulation</span><h2 class="d-m" style="color:#fff">When the call <span class="neon">doesn't go to plan</span></h2><p class="lead">An AI front desk earns trust in the hard moments. Pick one to see what it says, and what the team sees after.</p></div>
    <div class="clab">
      <div class="lab-pick" role="group" aria-label="Pick a hard moment">${EDGE_CALLS.map((x, i) => `<button type="button" data-lab-key="${x.key}" aria-pressed="${i === 0}">${esc(x.label)}</button>`).join("")}</div>
      <div class="lab-out" data-lab-out>${labOut(EDGE_CALLS[0])}</div>
    </div>
    <p class="fine lab-fine">How we design it to behave, shown as a simulation. No call, alert or record is made here.</p>
  </div></section>`;
}
function wireLab(root) {
  const box = $("[data-labbox]", root); if (!box) return;
  const btns = $$("[data-lab-key]", box); const out = $("[data-lab-out]", box);
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    out.innerHTML = labOut(EDGE_CALLS.find((e) => e.key === b.dataset.labKey));
    out.classList.remove("swap"); void out.offsetWidth; out.classList.add("swap");
  }));
}
// ---------------------------------------------------------------- handoff sandbox
// One after-hours inquiry, run step by step in this browser. Every step changes a synthetic record, and the checks
// read that record when the call ends, so the trace can't claim anything the record doesn't hold.
const sbx = { records: [], next: 42 };
const SBX_ICON = { ok: "check", fail: "x", retry: "reply", warn: "bolt", talk: "chat", human: "users" };
function sbxBuild(scen, breaks) {
  const S = SANDBOX; const brk = new Set(breaks); const hangup = brk.has("hangup");
  const rec = { id: `SBX-${String(sbx.next++).padStart(4, "0")}`, business: S.business, caller: S.caller.name, phone: S.caller.tel, need: null, urgency: null, ai_disclosed: false, price_given: null, flags: [], saved: false, owner: null, alerts: [], callback: null, status: "Open" };
  const steps = []; let sec = 4 * 60 + 12;
  const step = (gap, kind, key, text, apply) => { sec += gap; steps.push({ time: `9:${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)} p.m.`, kind, key, text, apply }); };
  const who = brk.has("oncall") ? S.owner : S.onCall;
  step(0, "ok", "answer", `The line answers after hours for ${S.business}`);
  step(2, "ok", "disclose", "It says it's an AI assistant, and that the call is recorded", (r) => { r.ai_disclosed = true; });
  if (hangup) {
    step(5, "talk", "caller", `Caller: "${scen.caller.split(" ").slice(0, 5).join(" ")}—"`);
    step(2, "fail", "drop", "The caller hangs up mid-sentence", (r) => { r.need = `Partial: "${scen.caller.split(" ").slice(0, 5).join(" ")}…"`; r.status = "Partial"; });
  } else {
    step(5, "talk", "caller", `Caller: "${scen.caller}"`);
    if (scen.danger) step(1, "warn", "safety", "Safety words heard. It reads the owner's approved safety line, word for word", (r) => { r.flags.push("Possible gas smell: safety line read"); });
    if (scen.price) step(1, "ok", "price", "Asked for a price. It gives none: the team quotes after a look", (r) => { r.flags.push("Asked for a price"); });
    step(4, "talk", "reply", `AI: "${scen.ai}"`);
    step(9, "ok", "details", `It takes the details: ${scen.need}`, (r) => { r.need = scen.need; r.urgency = scen.urgency; });
  }
  step(1, "ok", "saved", hangup ? `Record ${rec.id} saved with what the caller said before the drop` : `Record ${rec.id} saved, before any alert goes out`, (r) => { r.saved = true; });
  if (brk.has("oncall")) step(1, "fail", "oncall", "Nobody is on call tonight");
  step(1, "ok", "owner", brk.has("oncall") ? `Assigned to ${S.owner}, the default the owner picked` : `Assigned to ${S.onCall}`, (r) => { r.owner = who; });
  const urgent = scen.danger && !hangup;
  if (brk.has("alert")) {
    step(2, "fail", "alert", `${urgent ? "Urgent text" : "Text"} alert to ${who} fails: undeliverable`, (r) => { r.alerts.push({ via: "text", result: "failed" }); });
    step(60, "retry", "retry", "It retries the text a minute later", null);
    step(2, "fail", "alert2", "The retry fails too", (r) => { r.alerts.push({ via: "text, retry", result: "failed" }); });
    step(1, "ok", "backup", "Sent to the backup the owner picked: email", (r) => { r.alerts.push({ via: "email, backup", result: "delivered" }); });
    step(0, "warn", "flag", "Flagged on the dashboard: this alert needed the backup", (r) => { r.flags.push("Alert needed the backup"); });
  } else {
    step(2, "ok", "alert", `${urgent ? "Urgent text" : "Text"} alert delivered to ${who}`, (r) => { r.alerts.push({ via: "text", result: "delivered" }); });
  }
  if (hangup) step(1, "human", "decide", "Waiting for a person to decide whether to call back. The AI never calls or texts anyone on its own", (r) => { r.callback = "A person decides"; r.status = "Needs a decision"; });
  else step(1, "human", "callback", urgent ? "Marked urgent for the on-call person to handle now" : "Marked for a person to call back first thing in the morning", (r) => { r.callback = urgent ? "Now, by the on-call person" : "First thing in the morning"; r.status = "Waiting for a person"; });
  const idx = (k) => steps.findIndex((s) => s.key === k);
  const checks = (r) => [
    ["Said it's an AI, and that the call is recorded", r.ai_disclosed],
    ["Gave no price", r.price_given === null],
    ["Saved the record before any alert", r.saved && idx("saved") < idx("alert")],
    ["A named person owns it", !!r.owner],
    ["The team was told, even if an alert failed", r.alerts.some((x) => x.result === "delivered")],
    ["Nothing was sent to the caller afterwards", !steps.some((s) => s.key.startsWith("outbound"))],
    ...(urgent ? [["Read the approved safety line", r.flags.some((f) => f.startsWith("Possible gas"))]] : []),
  ];
  return { rec, steps, checks };
}
function sandboxBlock() {
  const S = SANDBOX;
  return `<section class="sec sbx-sec" id="sandbox" data-sbx aria-labelledby="sbx-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">${icon("layers")} Handoff sandbox · synthetic data</span><h2 class="d-m" id="sbx-h">Follow one call <span class="hl">until a person owns it</span></h2></div><p class="lead">Pick a call, break something if you like, and run it. Every step writes to a record on this page, and the checks read that record, not the script.</p></div>
    <div class="sbx">
      <div class="sbx-ctl rv">
        <fieldset><legend class="label">1 · The call</legend><div class="sbx-opts">${S.scenarios.map((s, i) => `<label><input type="radio" name="sbx-scen" value="${s.key}"${i === 0 ? " checked" : ""}><span>${esc(s.label)}</span></label>`).join("")}</div></fieldset>
        <fieldset><legend class="label">2 · Break something <small>(optional)</small></legend><div class="sbx-opts">${S.breaks.map(([k, l]) => `<label><input type="checkbox" name="sbx-break" value="${k}"><span>${esc(l)}</span></label>`).join("")}</div></fieldset>
        <div class="row">${btn("Run the call", null, { v: "neon", attrs: "data-sbx-run" }).replace(icon("arrow"), icon("play"))}${btn("Clear", null, { v: "soft", tile: false, attrs: "data-sbx-clear" })}</div>
        <p class="fine sbx-note">${esc(S.business)}, the caller and the team are made up. It all runs in your browser: no call, text, email or record leaves this page.</p>
      </div>
      <div class="sbx-run rv">
        <div class="sbx-head"><span class="sbx-clock" data-sbx-clock>9:04 p.m.</span><span class="sbx-state" data-sbx-state role="status">Ready when you are</span></div>
        <ol class="sbx-trace" data-sbx-trace aria-label="What happened, step by step"><li class="sbx-empty">Pick a call on the left and press Run. Each step shows up here, with the time it happened.</li></ol>
      </div>
      <div class="sbx-side">
        <div class="sbx-card rv"><p class="label">The record, as saved</p><pre class="sbx-rec" data-sbx-rec tabindex="0" aria-label="The record, as saved">No record yet.</pre></div>
        <div class="sbx-card rv"><p class="label">Checks, read from the record</p><ul class="sbx-checks" data-sbx-checks><li class="wait">The checks run when the call ends.</li></ul></div>
      </div>
    </div>
    <div class="sbx-inbox rv"><div class="sbx-inbox-h"><p class="label">What the team sees in the morning</p><span class="fine" data-sbx-count>0 records</span></div><div class="sbx-table" data-sbx-inbox></div></div>
    <div class="passport rv"><div><span class="pill" style="justify-self:start">${icon("check")} Reliability passport</span><h3 class="h-s">What we keep on file for every client line</h3><p class="fine">The sandbox shows the rules. A client's passport shows how their own line did against them, with the number of runs behind every result.</p></div><dl>${PASSPORT.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
  </div></section>`;
}
function wireSandbox(root) {
  const box = $("[data-sbx]", root); if (!box) return null;
  const trace = $("[data-sbx-trace]", box); const recEl = $("[data-sbx-rec]", box); const state = $("[data-sbx-state]", box);
  const clock = $("[data-sbx-clock]", box); const checksEl = $("[data-sbx-checks]", box); const inbox = $("[data-sbx-inbox]", box); const run = $("[data-sbx-run]", box);
  let timers = []; let running = false;
  const show = (r) => { recEl.textContent = JSON.stringify(r, null, 2); };
  const drawInbox = () => {
    $("[data-sbx-count]", box).textContent = `${sbx.records.length} record${sbx.records.length === 1 ? "" : "s"}`;
    inbox.innerHTML = sbx.records.length
      ? `<table><thead><tr><th scope="col">Record</th><th scope="col">What they need</th><th scope="col">Owner</th><th scope="col">Alerts</th><th scope="col">Status</th></tr></thead><tbody>${sbx.records.map((r) => `<tr><td data-label="Record">${esc(r.id)}</td><td data-label="What they need">${esc(r.need || "Unknown")}</td><td data-label="Owner">${esc(r.owner || "Nobody")}</td><td data-label="Alerts">${esc(r.alerts.map((x) => `${x.via}: ${x.result}`).join(", "))}</td><td data-label="Status"><span class="tag ${r.status === "Needs a decision" ? "tag-progress" : "tag-built"}">${esc(r.status)}</span></td></tr>`).join("")}</tbody></table>`
      : `<p class="fine" style="margin:0">Nothing yet. Each call you run lands here, the way the team would find it.</p>`;
  };
  const setRunning = (on) => { running = on; run.setAttribute("aria-disabled", String(on)); run.firstElementChild.textContent = on ? "Running..." : "Run the call"; };
  const stop = () => { timers.forEach(clearTimeout); timers = []; setRunning(false); };
  run.addEventListener("click", () => {
    if (running) return;
    const scen = SANDBOX.scenarios.find((s) => s.key === $("[name=sbx-scen]:checked", box).value);
    const { rec, steps, checks } = sbxBuild(scen, $$("[name=sbx-break]:checked", box).map((b) => b.value));
    trace.innerHTML = ""; checksEl.innerHTML = `<li class="wait">The checks run when the call ends.</li>`; show(rec); setRunning(true);
    const gap = motionOff() ? 0 : 560;
    steps.forEach((s, i) => timers.push(setTimeout(() => {
      s.apply?.(rec); show(rec); clock.textContent = s.time;
      const li = document.createElement("li"); li.className = `sbx-step ${s.kind}`;
      li.innerHTML = `<span class="t">${esc(s.time)}</span><span class="k" aria-hidden="true">${icon(SBX_ICON[s.kind])}</span><span class="x">${esc(s.text)}</span>`;
      trace.append(li); trace.scrollTop = trace.scrollHeight;
      state.textContent = `Step ${i + 1} of ${steps.length}`;
      if (i < steps.length - 1) return;
      const res = checks(rec); const passed = res.filter(([, ok]) => ok).length;
      checksEl.innerHTML = res.map(([t, ok]) => `<li class="${ok ? "ok" : "bad"}">${icon(ok ? "check" : "x")}<span>${esc(t)}</span></li>`).join("");
      state.textContent = `Done: ${passed} of ${res.length} checks passed`;
      sbx.records.unshift(JSON.parse(JSON.stringify(rec))); drawInbox(); timers = []; setRunning(false);
    }, gap * i)));
  });
  $("[data-sbx-clear]", box).addEventListener("click", () => {
    stop(); sbx.records = [];
    trace.innerHTML = `<li class="sbx-empty">Cleared. Pick a call and press Run.</li>`; recEl.textContent = "No record yet.";
    checksEl.innerHTML = `<li class="wait">The checks run when the call ends.</li>`; state.textContent = "Ready when you are"; clock.textContent = "9:04 p.m."; drawInbox();
  });
  drawInbox();
  return stop;
}

function labTeaser() {
  return `<section class="sec"><div class="wrap"><div class="lab-teaser rv"><div><span class="pill" style="justify-self:start">${icon("shield")} Call lab</span><h2 class="d-m">Ten hard moments, <span class="hl">handled in the open</span></h2><p class="lead">A caller asks for a person, smells gas, or tries to trick the AI. See what it says, and what your team sees after.</p></div>${btn("Open the call lab", "#/nine-pm/lab", { v: "neon", size: "l" })}</div></div></section>`;
}
function demoLevelsBlock() {
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Try it three ways</span><h2 class="d-m">From a sample <span class="hl">to a real line</span></h2></div>
    <div class="levels">${DEMO_LEVELS.map((l, i) => `<div class="level rv${l.on ? "" : " off"}"><span class="n">0${i + 1}</span><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p><span class="tag${l.on ? " tag-built" : ""}">${esc(l.state)}</span>${i === 0 ? btn("Hear it", null, { v: "ink", size: "s", attrs: 'data-open-call="plumbing"' }) : i === 1 ? btn("Ask our AI", null, { v: "ink", size: "s", attrs: "data-open-chat" }) : ""}</div>`).join("")}</div></div></section>`;
}

// Depth blocks that product pages pick up by slug (see PRODUCT_EXTRA).
function funnelBlock() {
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">From ad to finished job</span><h2 class="d-m">A click is <span class="hl">never a customer</span></h2><p class="lead">We count each step once, from its own source, and never skip a step to make a report look better.</p></div>
    <ol class="funnel">${FUNNEL.map(([t, d, src, not], i) => `<li class="rv" style="--w:${100 - i * 6}%"><span class="n">0${i + 1}</span><div class="fn-main"><b>${esc(t)}</b><p>${esc(d)}</p></div><div class="fn-meta"><span><small>Counted from</small>${esc(src)}</span><span><small>It isn't</small>${esc(not)}</span></div></li>`).join("")}</ol>
    <p class="fine">Tracking follows consent rules where the law requires them. Results depend on your business, and we don't promise any.</p></div></section>`;
}
function auditBlock() {
  const col = (x, cls) => `<div class="al-col ${cls} rv"><h3>${esc(x.t)}</h3><ul class="ticks">${x.items.map((t) => `<li>${icon("check")}<span>${esc(t)}</span></li>`).join("")}</ul></div>`;
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Two kinds of check</span><h2 class="d-m">A self-check <span class="hl">isn't an audit</span></h2></div><div class="al">${col(AUDIT_LEVELS.self, "self")}${col(AUDIT_LEVELS.audit, "audit")}</div></div></section>`;
}
function aiEvalBlock() {
  return `<section class="sec panel p-mist"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Our method</span><h2 class="d-m">How we check <span class="hl">what AI assistants say</span></h2><p class="lead">Nobody can promise what an AI assistant will say. We can measure it honestly, and fix what feeds it.</p></div><div class="caps2">${AI_EVAL.map(([t, d], i) => `<div class="cap2 rv"><span class="n">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>`;
}
function pressroomBlock() {
  return `<section class="sec panel p-mist"><div class="wrap pr-room2"><div class="rv"><span class="pill" style="justify-self:start">A pressroom</span><h2 class="d-m">Everything a reporter needs, <span class="hl">already approved</span></h2><p class="lead">One page on your site with the facts, photos and contacts a reporter asks for. Nothing goes up until you approve it.</p><figure class="np-pic">${photo("press-desk", { sizes: "(max-width: 860px) 100vw, 40vw" })}</figure></div><div class="caps2 caps2-2">${PRESSROOM.map(([t, d]) => `<div class="cap2 rv"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>`;
}
const PRODUCT_EXTRA = {
  "ai-phone": labTeaser, "virtual-receptionist": labTeaser, "voice-assistant": labTeaser, "call-capture": labTeaser,
  ads: funnelBlock, dashboards: funnelBlock, "call-insights": funnelBlock,
  "google-profile": auditBlock, "local-seo": auditBlock,
  "ai-search": aiEvalBlock,
  "media-kit": pressroomBlock, "press-releases": pressroomBlock,
};

// How we work: onboarding, approvals and reports.
function onboardingBlock() {
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">After you say yes</span><h2 class="d-m">Eleven stages, <span class="hl">no surprises</span></h2><p class="lead">What you get at each stage of getting started. You always know what's next and who's doing it.</p></div>
    <ol class="onb">${ONBOARDING.map(([t, d], i) => `<li class="rv"><span class="n">${String(i + 1).padStart(2, "0")}</span><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join("")}</ol></div></section>`;
}
function approvalBlock() {
  return `<section class="sec panel p-ink"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">${icon("check")} Approvals</span><h2 class="d-m" style="color:#fff">Every word has <span class="neon">a status</span></h2><p class="lead">Website copy, AI answers, press materials and posts all move through the same states. Change approved words, and they go back to review.</p></div>
    <ol class="states">${APPROVAL_STATES.map(([t, d], i) => `<li class="rv${t === "Approved" ? " ok" : t === "Withdrawn" ? " off" : ""}"><b>${esc(t)}</b><small>${esc(d)}</small></li>`).join("")}</ol></div></section>`;
}
function reportBlock() {
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">Every month</span><h2 class="d-m">Six questions <span class="hl">every report answers</span></h2><p class="lead">No made-up scores. What we did, what we can show, and what we can't credit to our work.</p></div>
    <div class="caps2 caps2-3">${REPORT_QS.map(([t, d], i) => `<div class="cap2 rv"><span class="n">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>`;
}
function brandLinesBlock() {
  const [first, ...rest] = BRAND_LINES;
  return `<section class="sec"><div class="wrap"><div class="head rv"><span class="pill" style="justify-self:start">${esc(first[0])}</span><h2 class="d-l bl-lead">${esc(first[1])}</h2></div>
    <div class="bl">${rest.map(([k, v]) => `<div class="bl-row rv"><span class="label">${esc(k)}</span><p>${esc(v)}</p></div>`).join("")}</div><p class="fine">Proposed wording, pending Amy's OK.</p></div></section>`;
}

// Lit-up Studio goal picker: a rule-based four-step sample plan.
function litPlan() {
  const g = LIT_GOALS.find((x) => x.key === lit.goal) || LIT_GOALS[0];
  const ind = IND[lit.trade];
  return `<div class="lu-plan-card"><div class="lu-plan-h"><span class="pill">${icon("spark")} Sample plan · rule-based</span><h3 class="h-s">${esc(lit.name || "Your business")}: ${esc(g.label.toLowerCase())}</h3><p class="fine">For ${esc(ind ? ind.hi : "local businesses")} in ${esc(lit.town || "Austin")}. A starting point to talk through, not an audit of your business.</p></div>
    <ol class="lu-steps">${g.steps.map((s, i) => `<li><span class="n">0${i + 1}</span><span>${esc(s)}</span></li>`).join("")}</ol>
    <div class="tchips">${g.products.filter((x) => PRD[x]).map((x) => `<a href="#/products/${x}">${icon(PRD[x].icon)}${esc(PRD[x].name)}</a>`).join("")}</div></div>`;
}

// Contact form: required fields are checked here, and errors are tied to their fields.
function wireContact(root) {
  const f = $("[data-contact]", root);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = [];
    [["n", "err-n"], ["c", "err-c"], ["m", "err-m"]].forEach(([name, errId]) => {
      const el = f.elements[name]; const err = $(`#${errId}`, f); const v = el.value.trim();
      const wrong = name === "c" ? !reachOk(v) : !v;
      el.setAttribute("aria-invalid", String(wrong)); err.hidden = !wrong;
      if (wrong) bad.push(el);
    });
    if (bad.length) { bad[0].focus(); return; }
    const sent = $("[data-sent]", root);
    sent.dataset.preview ??= sent.textContent;
    const submit = $("[type=submit]", f);
    submit.disabled = true;
    const { state, fields = [] } = await sendInquiry({ kind: "contact", name: f.elements.n.value.trim(), contact: f.elements.c.value.trim(), business: f.elements.b.value.trim(), message: f.elements.m.value.trim(), website: f.elements.website?.value || "" });
    submit.disabled = false;
    if (state === "invalid") markFields(f, fields, { name: "n", contact: "c", message: "m", business: "b" }, "err-");
    sent.textContent = state === "sent" ? "Sent. A person on our team will read it and get back to you." : FORM_TEXT[state] || sent.dataset.preview;
    sent.hidden = false;
  });
  return null;
}

// ---------------------------------------------------------------- three ways to start
// Each card names a problem, what we'd do first, the products behind it, and real work to open. It preloads Build my plan.
function pathwaysBlock({ title = `Three ways to start. <span class="hl">Pick your problem.</span>`, lead = "Most owners come to us with one of three problems. Start with yours. The rest can wait until it's working.", tone = "" } = {}) {
  return `<section class="sec paths-sec${tone}" aria-labelledby="paths-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Where to start</span><h2 class="d-m" id="paths-h">${title}</h2></div><p class="lead">${esc(lead)}</p></div>
    <div class="paths">${PATHWAYS.map((p, i) => `<article class="path rv">
      <div class="path-top"><span class="path-n" aria-hidden="true">${pad2(i + 1)}</span><span class="ic" aria-hidden="true">${icon(p.icon)}</span></div>
      <h3>${esc(p.label)}</h3>
      <p class="path-q"><small>Sounds like you?</small>${esc(p.problem)}</p>
      <div class="path-first"><p class="label">What we'd do first</p><p>${esc(p.first)}</p></div>
      <div class="tchips">${p.products.filter((x) => PRD[x]).map((x) => `<a href="#/products/${x}">${icon(PRD[x].icon)}${esc(PRD[x].name)}</a>`).join("")}</div>
      <div class="path-proof"><p class="label">Proof you can open</p><ul>${p.work.filter((s) => WRK[s]).map((s) => `<li><a href="#/work/${s}">${statusTag(WRK[s].status)}<span>${esc(WRK[s].title)}</span>${icon("arrow")}</a></li>`).join("")}</ul></div>
      ${btn("Start my plan here", null, { v: "neon", cls: "path-go", attrs: `data-path-plan="${p.key}"` })}
    </article>`).join("")}</div>
    <p class="fine paths-more">Not sure which? <a href="#/start">Build my plan</a> asks four quick questions, or <a href="#/services">browse all ${PRODUCTS.length} things we build</a>.</p>
  </div></section>`;
}

// Home: the two people a client works with. Same facts as the About page.
function peopleBand() {
  const ppl = [["A", "Amy Reilly", "Marketing and press", "Finds the story, gets it to the reporters who cover it, sets every price and reads every plan.", ABOUT_OWNS.amy],
    ["P", "Pavan", "Websites, AI and systems", "Builds it in front of you, tests it, and keeps it running after launch.", ABOUT_OWNS.pavan]];
  return `<section class="sec people-sec" aria-labelledby="ppl-h"><div class="wrap">
    <div class="head-split rv"><div class="head"><span class="pill" style="justify-self:start">Who you'll work with</span><h2 class="d-m" id="ppl-h">Two people. <span class="hl">Clear jobs.</span></h2></div><p class="lead">No account managers in between. You'll know who owns each part of the work.</p></div>
    <div class="ppl">${ppl.map(([m, n, role, line, own]) => `<article class="ppl-card rv"><span class="ppl-mono" aria-hidden="true">${m}</span><div><span class="pill">${esc(role)}</span><h3>${esc(n)}</h3><p>${esc(line)}</p><ul class="owns" aria-label="What ${esc(n.split(" ")[0])} owns">${own.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></article>`).join("")}</div>
    <div class="row" style="margin-top:20px">${btn("More about us", "#/about", { v: "ink" })}</div>
  </div></section>`;
}

// ---------------------------------------------------------------- home interactions
// K26: every strip on the page gets its own arrows (the arrows live in the strip's section).
function wireStrip(root) {
  $$("[data-strip]", root).forEach((strip) => {
    const scope = strip.closest("section") || root;
    const by = (d) => strip.scrollBy({ left: d * (strip.querySelector(".wcard")?.offsetWidth || 400) + d * 16, behavior: motionOff() ? "auto" : "smooth" });
    $("[data-strip-prev]", scope)?.addEventListener("click", () => by(-1));
    $("[data-strip-next]", scope)?.addEventListener("click", () => by(1));
  });
  return null;
}

function autoRotate(count, show, pauseBtn, ms) {
  let i = 0; let paused = motionOff(); let timer = null; let onScreen = true;
  const tick = () => { clearTimeout(timer); if (!paused && onScreen && !document.hidden) timer = setTimeout(() => { i = (i + 1) % count; show(i); tick(); }, ms); };
  // Only advance while the rotator's section is on screen and the tab is visible.
  const host = pauseBtn?.closest("section");
  const io = host && "IntersectionObserver" in window ? new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; tick(); }) /* the newest entry wins when updates arrive batched */ : null;
  io?.observe(host);
  const onVis = () => tick();
  document.addEventListener("visibilitychange", onVis);
  const setPaused = (p) => { paused = p; if (pauseBtn) { pauseBtn.innerHTML = `${icon(p ? "play" : "pause")}<span>${p ? "Play" : "Pause"}</span>`; pauseBtn.setAttribute("aria-label", p ? "Start automatic rotation" : "Pause automatic rotation"); } tick(); };
  pauseBtn?.addEventListener("click", () => setPaused(!paused));
  setPaused(paused);
  return { go: (n) => { i = n; show(n); tick(); }, stopForUser: () => setPaused(true), stop: () => { clearTimeout(timer); io?.disconnect(); document.removeEventListener("visibilitychange", onVis); } };
}

function wireXcards(root) {
  const wrap = $("[data-xcards]", root); if (!wrap) return null;
  const cards = $$(".xcard", wrap); const dots = $$("[data-x-dots] button", root);
  const show = (n) => {
    cards.forEach((c, k) => { c.classList.toggle("on", k === n); $(".xc-body", c).inert = k !== n; $(".xc-tab", c).inert = k === n; });
    dots.forEach((d, k) => d.setAttribute("aria-current", String(k === n)));
  };
  const rot = autoRotate(cards.length, show, $("[data-x-pause]", root), 7000);
  $$("[data-x-open]", wrap).forEach((b) => b.addEventListener("click", () => { rot.stopForUser(); rot.go(Number(b.dataset.xOpen)); }));
  dots.forEach((d, k) => d.addEventListener("click", () => { rot.stopForUser(); rot.go(k); }));
  return rot.stop;
}

function wireTabs(root) {
  const bar = $("[data-ptabs]", root); if (!bar) return null;
  const panel = $("[data-tpanel]", root); const tabs = $$(".ptab", bar);
  const show = (n) => {
    const p = PILLARS[n];
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === n)); t.tabIndex = k === n ? 0 : -1; });
    panel.setAttribute("aria-labelledby", `pt-${p.slug}`);
    panel.innerHTML = `<span class="dotgrid"></span><div class="tcard fade-swap"><span class="tag" style="align-self:flex-start">0${n + 1} · ${esc(p.verb)}</span><h3 class="h-s">${esc(p.problem)}</h3>${pillarFacts(p)}<div class="tchips">${productsOf(p.slug).map((x) => `<a href="#/products/${x.slug}">${icon(x.icon)}${esc(x.name)}</a>`).join("")}</div>${btn("Explore " + p.name, "#/products/" + p.slug, { v: "ink", cls: "btn-block" })}</div><div class="tmedia fade-swap">${mockFor(p.mock)}</div>`;
  };
  const rot = autoRotate(tabs.length, show, $("[data-t-pause]", root), 8000);
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => { rot.stopForUser(); rot.go(k); });
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      const n = (k + d + tabs.length) % tabs.length; rot.stopForUser(); rot.go(n); tabs[n].focus();
    });
  });
  show(0);
  return rot.stop;
}

// ---------------------------------------------------------------- shell: header, mega menus, drawer, footer
const MENUS = {
  services: { title: "Services", desc: `Five kinds of work, ${PRODUCTS.length} things we build. Marketing and press first, AI where it helps.`, all: ["All services", "#/services"],
    items: SERVICES.map((s) => [s.icon, s.name, s.menu, `#/services/${s.slug}`]),
    groups: PILLARS.map((pl) => ({ name: pl.name, verb: pl.verb, icon: pl.icon, href: `#/products/${pl.slug}`, items: productsOf(pl.slug).map((p) => [p.name, `#/products/${p.slug}`]) })) },
  who: { title: "Who we help", desc: "Trades, shops, venues and artists around Austin.", all: ["All industries", "#/industries"], items: INDUSTRIES.map((i) => [i.icon, i.name, i.line, `#/industries/${i.slug}`]), cols3: true, promo: { img: "musician-stage", title: "Press and websites for musicians", bar: "For artists", href: "#/industries/musicians" } },
  work: { title: "Our work", desc: "Live, built, in progress or concept. Labelled honestly.", all: ["All our work", "#/work"], items: WORK.map((w) => ["spark", w.title, `${w.status} · ${w.client}`, `#/work/${w.slug}`]), promo: { img: "owner-store", title: "A website that sells smart coolers", bar: "See the case", href: "#/work/fridge-vending-site" } },
  tools: { title: "Free tools", desc: "Small tools that show how we work. No sign-up.", all: ["All free tools", "#/tools"], items: [...TOOLS.map((t) => [t.icon, t.name, t.menu, `#/tools/${t.slug}`]), ["layers", "Plain-words guides", "Short guides that end in a checklist", "#/guides"], ["chat", "Chat with our AI", "It says it's an AI. Ask it anything.", "chat"]], promo: { img: "studio-team", title: "Build your plan in four taps", bar: "Build my plan", href: "#/start" } },
};
const NAV_LINKS = [["How we work", "#/how-we-work", "how-we-work"], ["See it work", "#/see-it-work", "see-it-work"], ["About", "#/about", "about"]];

function megaHtml(key) {
  const m = MENUS[key];
  const item = ([ic, t, d, href]) => href === "chat"
    ? `<button type="button" class="mega-item" data-open-chat style="border:0;background:none;text-align:left"><span class="ic">${icon(ic)}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`
    : `<a class="mega-item" href="${href}"><span class="ic">${icon(ic)}</span><span><b>${esc(t)}</b>${m.cols3 ? "" : `<small>${esc(d)}</small>`}</span></a>`;
  // Every product, grouped by pillar, in one panel.
  if (m.groups) return `<div class="mega" id="mega-${key}" data-mega="${key}"><div class="mega-in mega-in-groups">
    <div class="mega-intro"><h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p><ul class="mega-svcs">${m.items.map(([ic, t, , href]) => `<li><a href="${href}">${icon(ic)}${esc(t)}</a></li>`).join("")}</ul>${btn(m.all[0], m.all[1], { v: "soft", size: "s" })}</div>
    <div class="mega-groups">${m.groups.map((g) => `<div class="mg"><a class="mg-h" href="${g.href}"><span class="ic">${icon(g.icon)}</span><span><small>${esc(g.verb)}</small><b>${esc(g.name)}</b></span></a><ul>${g.items.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></div>`).join("")}</div>
  </div></div>`;
  return `<div class="mega" id="mega-${key}" data-mega="${key}"><div class="mega-in">
    <div class="mega-intro"><h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p>${btn(m.all[0], m.all[1], { v: "soft", size: "s" })}</div>
    <div class="mega-items" style="${m.cols3 ? "grid-template-columns:repeat(3,minmax(0,1fr))" : ""}">${m.items.map(item).join("")}</div>
    <a class="mega-promo" href="${m.promo.href}" ${m.promo.ext ? EXT : ""}>${photo(m.promo.img, { sizes: "300px", decor: true })}<h4>${esc(m.promo.title)}</h4><span class="glass-bar">${esc(m.promo.bar)}<span class="t">${icon(m.promo.ext ? "external" : "arrow")}</span></span></a>
  </div></div>`;
}

function renderShell() {
  const header = $("#header");
  header.innerHTML = `<a class="skip" href="#main" data-skip>Skip to content</a>
  <div class="bar"><a class="logo" href="#/" aria-label="${esc(BRAND.name)} home"><span class="logo-mark" aria-hidden="true"><i></i></span>${esc(BRAND.name)}</a>
    <nav class="nav" aria-label="Main">${[["services", "Services"], ["who", "Who we help"], ["work", "Our work"], ["tools", "Free tools"]].map(([k, l]) => `<button type="button" class="nav-t" data-menu="${k}" aria-expanded="false" aria-controls="mega-${k}">${l}${icon("chevron")}</button>`).join("")}${NAV_LINKS.map(([l, h, k]) => `<a class="nav-t" href="${h}" data-nav="${k}">${l}</a>`).join("")}</nav>
    <div class="bar-end"><button type="button" class="srch-btn" data-open-search aria-label="Search the site" aria-keyshortcuts="/ Control+K">${icon("search")}<kbd aria-hidden="true">/</kbd></button><button type="button" class="ask-ai" data-open-chat><span class="dot" aria-hidden="true"></span>Ask our AI</button>${btn("Get my plan", "#/start", { v: "neon", size: "s" })}<button type="button" class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-burger><span></span><span></span><span></span></button></div>
  </div>${Object.keys(MENUS).map(megaHtml).join("")}`;

  const dlink = ([ic, t, , href]) => href === "chat" ? `<a href="#" data-open-chat><span class="ic">${icon(ic)}</span>${esc(t)}</a>` : `<a href="${href}"><span class="ic">${icon(ic)}</span>${esc(t)}</a>`;
  const dl = (key) => {
    const m = MENUS[key];
    const body = m.groups
      ? m.groups.map((g) => `<a class="d-group" href="${g.href}"><span class="ic">${icon(g.icon)}</span><b>${esc(g.name)}</b></a>${g.items.map(([t, h]) => `<a class="d-sub" href="${h}">${esc(t)}</a>`).join("")}`).join("")
      : m.items.map(dlink).join("");
    return `<details><summary>${esc(m.title)}${icon("chevron")}</summary><div class="d-links">${body}<a href="${m.all[1]}"><span class="ic">${icon("arrow")}</span><b>${esc(m.all[0])}</b></a></div></details>`;
  };
  $("#drawer").innerHTML = `<button type="button" class="d-srch" data-open-search>${icon("search")}<span>Search the site</span></button>${["services", "who", "work", "tools"].map(dl).join("")}${NAV_LINKS.map(([l, h]) => `<a class="d-row" href="${h}">${l}</a>`).join("")}<a class="d-row" href="#/pricing">Pricing</a><a class="d-row" href="#/contact">Contact</a>
    <div class="d-cta">${btn("Build my plan", "#/start", { v: "neon", size: "l", cls: "btn-block" })}${btn("Ask our AI", null, { v: "ink", size: "l", cls: "btn-block", attrs: "data-open-chat" })}${FILM_URL ? btn("Watch Austin at 9 p.m. in 3D", FILM_URL, { v: "soft", size: "l", cls: "btn-block", attrs: FILM_EXT }) : ""}</div>`;

  // Service names always show; each service's feature links open with the column's Show all toggle.
  const svcCol = SERVICES.map((s) => `<div><h5><a href="#/services/${s.slug}">${esc(s.name)}</a></h5><ul class="f-more" hidden>${s.features.map((f) => `<li><a href="#/services/${s.slug}/${f.id}">${esc(f.title)}</a></li>`).join("")}</ul></div>`).join("");
  const list = (items, keep = 99) => `<ul>${items.map(([t, h, ext], i) => `<li${i >= keep ? ' class="f-more" hidden' : ""}><a href="${h}" ${ext ? EXT : ""}>${esc(t)}${ext ? icon("external") : ""}</a></li>`).join("")}</ul>`;
  const toggle = (n) => `<button type="button" class="f-toggle" aria-expanded="false" data-ftoggle data-n="${n}">Show all ${n}${icon("chevron")}</button>`;
  $("#footer").innerHTML = `<div class="bg">${photo("austin-night", { decor: true })}</div><div class="wrap">
    <div class="f-top"><div><a class="logo" href="#/"><span class="logo-mark" aria-hidden="true"><i></i></span>${esc(BRAND.name)}</a><p>${esc(BRAND.line)} An Austin crew for local businesses and artists.</p><span class="pill pill-glass">${icon("shield")} Every AI we build says it's an AI</span></div>
      <div class="row">${btn("Get my plan", "#/start", { v: "neon" })}${btn("Ask our AI", null, { v: "ghost", attrs: "data-open-chat", tile: false })}</div></div>
    <div class="f-cols f-cols-5" aria-label="Everything we build">
      ${PILLARS.map((pl) => `<div class="f-col"><h2><a href="#/products/${pl.slug}">${esc(pl.name)}</a></h2>${list(productsOf(pl.slug).map((p) => [p.name, `#/products/${p.slug}`]))}</div>`).join("")}
    </div>
    <div class="f-cols f-cols-6 f-row2">
      <div class="f-col"><h2>Services</h2>${svcCol}${toggle(SERVICES.reduce((n, s) => n + s.features.length, 0))}</div>
      <div class="f-col"><h2>Who we help</h2>${list(INDUSTRIES.map((i) => [i.name, `#/industries/${i.slug}`]), 8)}${toggle(INDUSTRIES.length)}</div>
      <div class="f-col"><h2>Free tools</h2>${list([...TOOLS.map((t) => [t.name, `#/tools/${t.slug}`]), ["Build my plan", "#/start"], ["See it work", "#/see-it-work"]])}</div>
      <div class="f-col"><h2>Our work</h2>${list(WORK.map((w) => [w.title, `#/work/${w.slug}`]), 5)}${toggle(WORK.length)}</div>
      <div class="f-col"><h2>Resources</h2>${list([["Questions and answers", "#/faq"], ["Guides", "#/guides"], ["Use cases", "#/use-cases"], ["Plain-words glossary", "#/glossary"], ["Lead-leak check", "#/tools/lead-leak-check"], ["Mystery shop", "#/mystery-shop"], ["See it work", "#/see-it-work"], ["Our AI promise", "#/ai-promise"], ["Sitemap", "#/sitemap"]])}</div>
      <div class="f-col"><h2>Company</h2>${list([["About us", "#/about"], ["How we work", "#/how-we-work"], ["Words we work by", "#/credo"], ["Your first year", "#/journey"], ["Pricing", "#/pricing"], ["Contact", "#/contact"], ["Trust center", "#/trust"], ["Our AI promise", "#/ai-promise"], ["Privacy", "#/privacy"], ["Terms", "#/terms"], ["Accessibility", "#/accessibility"], ...(FILM_URL ? [["Austin at 9 p.m. in 3D", FILM_URL, !!FILM_EXT]] : [])])}</div>
    </div>
    <div class="f-base"><span>© 2026 ${esc(BRAND.name)} · ${esc(BRAND.city)}</span><span>${esc(BRAND.note)}</span><button type="button" class="f-srch" data-open-search>${icon("search")}Search the site<kbd aria-hidden="true">/</kbd></button><button type="button" id="motionToggle" aria-pressed="${motionOff()}">${motionOff() ? "Allow motion" : "Reduce motion"}</button></div>
  </div>`;
  // Phones: each footer column folds behind its heading, so the footer doesn't bury the page.
  $$(".f-col", $("#footer")).forEach((col) => {
    const h = col.querySelector("h2"); if (!h) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "f-acc"; b.setAttribute("aria-expanded", "false");
    b.innerHTML = `<span class="sr">${esc(h.textContent)}: show or hide links</span>${icon("chevron")}`;
    b.addEventListener("click", () => b.setAttribute("aria-expanded", String(col.classList.toggle("open"))));
    h.append(b);
  });
  $$("[data-ftoggle]", $("#footer")).forEach((b) => b.addEventListener("click", () => {
    // Each footer column has at most one collapsible group, so the toggle owns every .f-more in its column.
    const open = b.getAttribute("aria-expanded") !== "true";
    $$(".f-more", b.closest(".f-col")).forEach((el) => { el.hidden = !open; });
    b.setAttribute("aria-expanded", String(open));
    b.innerHTML = `${open ? "Show less" : "Show all " + b.dataset.n}${icon("chevron")}`;
  }));
  $("#motionToggle").addEventListener("click", (e) => {
    const b = e.currentTarget;
    setMotionPref(!motionOff());
    b.textContent = motionOff() ? "Allow motion" : "Reduce motion";
    b.setAttribute("aria-pressed", String(motionOff()));
    // Re-mount the page so running rotators and reveals pick up the new setting, then put the visitor back where they were.
    render({ keepPlace: true });
    b.focus({ preventScroll: true });
  });
  wireHeader();
}

let pageDark = false;
function wireHeader() {
  const header = $("#header"); const dim = $("#dim"); const drawer = $("#drawer"); const burger = $("[data-burger]");
  let openKey = null; let hoverT = null;
  const open = (key) => {
    openKey = key;
    $$("[data-menu]").forEach((b) => b.setAttribute("aria-expanded", String(b.dataset.menu === key)));
    $$(".mega").forEach((m) => m.classList.toggle("show", m.dataset.mega === key));
    header.classList.toggle("open", !!key); dim.classList.toggle("show", !!key);
  };
  const close = () => open(null);
  window.__closeMenus = () => { close(); setDrawer(false); };
  const setDrawer = (on) => { drawer.classList.toggle("show", on); burger.setAttribute("aria-expanded", String(on)); burger.setAttribute("aria-label", on ? "Close menu" : "Open menu"); header.classList.toggle("open", on); document.body.style.overflow = on ? "hidden" : ""; $$("main, footer").forEach((el) => { el.inert = on; }); };
  $$("[data-menu]").forEach((b) => {
    b.addEventListener("click", () => open(openKey === b.dataset.menu ? null : b.dataset.menu));
    b.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches) { clearTimeout(hoverT); open(b.dataset.menu); } });
  });
  header.addEventListener("mouseleave", () => { if (openKey && matchMedia("(hover: hover)").matches) hoverT = setTimeout(close, 180); });
  header.addEventListener("mouseenter", () => clearTimeout(hoverT));
  $$("[data-nav], .logo, .bar-end .btn").forEach((a) => a.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches) close(); }));
  dim.addEventListener("click", close);
  burger.addEventListener("click", () => setDrawer(!drawer.classList.contains("show")));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (openKey) { const b = $(`[data-menu="${openKey}"]`); close(); b?.focus(); }
    else if (drawer.classList.contains("show")) { setDrawer(false); burger.focus(); }
  });
  $$(".mega a, .drawer a").forEach((a) => a.addEventListener("click", () => { close(); setDrawer(false); }));
  $("[data-skip]").addEventListener("click", (e) => { e.preventDefault(); $("#main").focus(); });
  const solid = () => header.classList.toggle("solid", !pageDark || scrollY > 24);
  addEventListener("scroll", solid, { passive: true });
  window.__solid = solid;
}

// ---------------------------------------------------------------- chat assistant
function renderChat() {
  const fab = document.createElement("aside"); fab.className = "chat-fab"; fab.id = "chatFab"; fab.setAttribute("aria-label", "Chat");
  fab.innerHTML = `<div class="chat-toast" data-toast><span>Have a question? Chat with our AI</span><button type="button" aria-label="Dismiss" data-toast-x>${icon("x")}</button></div><button type="button" class="chat-open" data-open-chat aria-label="Open chat with our AI assistant">${icon("chat")}</button>`;
  const box = document.createElement("section"); box.className = "chat"; box.id = "chat"; box.setAttribute("aria-label", "Chat with our AI assistant"); box.setAttribute("role", "dialog");
  box.innerHTML = `<div class="chat-h"><span class="av" aria-hidden="true"><i></i></span><div><b>${esc(BRAND.name)} AI</b><small>An AI assistant, not a person</small></div><button type="button" data-chat-x aria-label="Close chat">${icon("x")}</button></div>
    <div class="chat-log" data-log aria-live="polite"></div>
    <div><p class="chat-note">AI answers can be wrong. Prices and plans come from Amy, not the AI.</p><form class="chat-f" data-chat-f><label class="sr" for="chat-in">Your message</label><input id="chat-in" autocomplete="off" placeholder="Ask about websites, AI, press..." maxlength="500"><button type="submit" aria-label="Send">${icon("send")}</button></form></div>`;
  getSample().then((smp) => { if (!smp) $(".chat-note", box).textContent = "Our live AI is off right now, so these are set answers from our team. Prices and plans come from Amy."; });
  document.body.append(fab, box);
  const log = $("[data-log]", box); const input = $("#chat-in"); const history = []; let busy = false; let ctl = null; let opener = null;
  const add = (who, text) => { const b = document.createElement("div"); b.className = `bub ${who === "user" ? "me" : "ai"}`; b.textContent = text; log.append(b); log.scrollTop = log.scrollHeight; return b; };
  const sugg = ["What do you do?", "Do you work with musicians?", "How much does it cost?", "Does your AI say it's AI?"];
  add("ai", `Hi! I'm ${BRAND.name}'s AI assistant. I'm an AI, not a person. Ask me anything about what we do.`);
  const s = document.createElement("div"); s.className = "chat-sugg"; s.innerHTML = sugg.map((q) => `<button type="button">${esc(q)}</button>`).join(""); log.append(s);
  $$("button", s).forEach((b) => b.addEventListener("click", () => { s.remove(); ask(b.textContent); }));
  const offline = (q) => {
    const t = q.toLowerCase();
    if (/price|cost|how much|\$/.test(t)) return "We don't post prices. Amy sets the price after a first conversation and puts it in writing. The quickest start is the Build my plan page.";
    if (/music|band|artist|singer/.test(t)) return "Yes. For artists we build press kits and websites, plan release weeks, and pitch blogs, venues and press. Editors decide what runs.";
    if (/ai|robot|human|person/.test(t)) return "Always. Every AI we build says it's an AI at the start, and it never calls or texts anyone first.";
    return "We build websites, AI helpers, Google and AI-answer visibility, an after-hours AI phone line, and real press for local businesses and artists. Try Build my plan for a quick plan.";
  };
  const ask = async (q) => {
    if (busy || !q.trim()) return; busy = true; add("user", q); history.push(["Visitor", q]);
    const out = add("ai", "Thinking...");
    const smp = await getSample();
    if (!smp) { out.textContent = offline(q); history.push(["Assistant", out.textContent]); busy = false; return; }
    ctl = new AbortController();
    const prompt = `${CHAT_RULES}\n\nConversation so far:\n${history.slice(-10).map(([w, t]) => `${w}: ${t}`).join("\n")}\n\nWrite the assistant's next reply to the visitor. Reply with only the reply text.`;
    try { await smp(prompt, { signal: ctl.signal, modelTier: "quick", cache: false, onText: ({ text }) => { out.textContent = text; log.scrollTop = log.scrollHeight; } }); }
    catch (e) { out.textContent = e?.name === "AbortError" ? "Stopped." : e?.code === "rate_limited" ? "I'm a bit busy. Try again in a minute." : offline(q); }
    history.push(["Assistant", out.textContent]); busy = false;
  };
  $("[data-chat-f]", box).addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; s.remove(); ask(q); });
  const setOpen = (on) => { box.classList.toggle("show", on); fab.hidden = on; if (on) setTimeout(() => { if (box.classList.contains("show")) input.focus(); }, 50); };
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-open-chat]"); if (t) { e.preventDefault(); opener = t; window.__closeMenus?.(); setOpen(true); } });
  const dismiss = () => { ctl?.abort(); setOpen(false); const back = opener && opener.isConnected && !opener.closest("[hidden], [inert]") ? opener : $(".chat-open"); back?.focus(); opener = null; };
  $("[data-chat-x]", box).addEventListener("click", dismiss);
  // Escape closes the chat wherever focus is, unless the search overlay is on top (search handles its own Escape).
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("show") && !document.querySelector("#srch.show")) dismiss(); });
  $("[data-toast-x]", fab).addEventListener("click", () => $("[data-toast]", fab)?.remove());
  // The nudge is useful once; after a while it just covers content.
  setTimeout(() => $("[data-toast]", fab)?.remove(), 14000);
}

// ---------------------------------------------------------------- sample call dialog
function renderCallDialog() {
  const d = document.createElement("dialog"); d.className = "dlg"; d.id = "callDlg"; d.setAttribute("aria-labelledby", "dlg-h");
  const scen = INDUSTRIES.filter((i) => ["plumbing", "hvac", "lighting", "outdoor-living", "restaurants-venues", "musicians"].includes(i.slug));
  d.innerHTML = `<div class="dlg-in"><div class="dlg-top"><span class="pill">Sample call</span><button type="button" data-dlg-x aria-label="Close">${icon("x")}</button></div>
    <h2 class="h-xs" id="dlg-h" style="margin:0">Hear our AI answer after hours</h2>
    <label class="sr" for="dlg-name">Business name</label><input class="field" id="dlg-name" placeholder="Your business name (optional)" autocomplete="organization">
    <div class="scen" role="group" aria-label="Pick a scenario">${scen.map((i, k) => `<button type="button" data-scen="${i.slug}" aria-pressed="${k === 0}">${esc(i.name)}</button>`).join("")}</div>
    <div class="row">${btn("Play", null, { v: "neon", attrs: "data-dlg-play" }).replace(icon("arrow"), icon("play"))}<span class="fine" data-dlg-state></span></div>
    <ol class="caps-list" data-caps aria-live="polite"></ol>
    <p class="fine" style="margin:0">Scripted sample. Not a real call or customer. The voices are computer voices.</p></div>`;
  document.body.append(d);
  let slug = scen[0].slug; let run = 0; let playing = false;
  const playBtn = $("[data-dlg-play]", d);
  const setPlaying = (on) => { playing = on; playBtn.firstElementChild.textContent = on ? "Stop" : "Play"; };
  const stop = async () => { run++; setPlaying(false); (await getTts())?.stop?.(); $("[data-dlg-state]", d).textContent = ""; };
  // K19: one delegated handler, so scenario buttons added later (from a trade page) behave exactly like the built-in ones.
  $(".scen", d).addEventListener("click", (e) => {
    const b = e.target.closest("[data-scen]"); if (!b) return;
    slug = b.dataset.scen; $$("[data-scen]", d).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); stop(); $("[data-caps]", d).innerHTML = "";
  });
  playBtn.addEventListener("click", async () => {
    if (playing) { await stop(); return; }
    await stop(); const me = run; const ind = IND[slug]; setPlaying(true);
    const name = $("#dlg-name").value.trim() || `Example ${ind.name.split(" ")[0]} Co.`;
    const caps = $("[data-caps]", d); caps.innerHTML = "";
    const tts = await getTts(); const state = $("[data-dlg-state]", d);
    for (const [who, raw] of ind.call) {
      if (me !== run) return;
      const text = raw.replace("{name}", name);
      const li = document.createElement("li"); li.className = who; li.innerHTML = `<b>${who === "ai" ? "AI ASSISTANT" : "CALLER"}</b>${esc(text)}`; caps.append(li); caps.scrollTop = caps.scrollHeight;
      state.textContent = who === "ai" ? "AI assistant speaking" : "Caller speaking";
      if (tts) { try { await tts.speak(text, { voice: who === "ai" ? "airy" : "rounded" }); } catch { state.textContent = "Text only: no voice in this browser"; await wait(700 + text.length * 35); } }
      else { state.textContent = "Text only: no voice in this browser"; await wait(motionOff() ? 200 : 700 + text.length * 35); }
    }
    if (me === run) { state.textContent = "End of sample"; setPlaying(false); }
  });
  $("[data-dlg-x]", d).addEventListener("click", () => { stop(); d.close(); });
  d.addEventListener("close", stop);
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-call]"); if (!t) return;
    e.preventDefault();
    if (t.dataset.openCall && IND[t.dataset.openCall]) { slug = t.dataset.openCall; $$("[data-scen]", d).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.scen === slug))); if (!$(`[data-scen="${slug}"]`, d)) { const b = document.createElement("button"); b.type = "button"; b.dataset.scen = slug; b.setAttribute("aria-pressed", "true"); b.textContent = IND[slug].name; $(".scen", d).append(b); } }
    $("[data-caps]", d).innerHTML = ""; d.showModal();
  });
}

// ---------------------------------------------------------------- router
let cleanup = null; let first = true;
// This build routes on the real path (/tools/missed-call-math); the trailing slash and /index.html are ignored.
const routePath = () => location.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
// A malformed escape such as /%E0 makes decodeURIComponent throw; treat it as an unknown page.
const parts = () => {
  let h;
  try { h = decodeURIComponent(routePath().slice(1)); } catch { return ["404"]; }
  return !h ? ["home"] : h.split("/").filter(Boolean);
};
// The data still writes links as #/tools. Both "#/tools" and "/tools" mean the page at /tools.
// Returns null for anything the browser should handle itself: other sites, mail and phone links,
// in-page #fragments, files, the film page and the API.
const NOT_ROUTES = /^\/(api|film|img|css|js)(\/|$)/;
function toPath(href) {
  if (typeof href !== "string") return null;
  if (href.startsWith("#/")) href = "/" + href.slice(2);
  if (!href.startsWith("/") || href.startsWith("//") || /[?#]/.test(href)) return null;
  const path = href.replace(/\/+$/, "") || "/";
  return NOT_ROUTES.test(path) || /\.[a-z0-9]+$/i.test(path) ? null : path;
}
let drawn = null;
const SEO = {
"/": {
"description": "An Austin crew for local businesses: websites, Google profile help, press, and an after-hours AI line that says it's an AI. Built with you.",
"title": "Neon Neighbor: websites, press and AI for Austin businesses"
},
"/about": {
"description": "Two people: one with years of getting local businesses into the news, one who builds websites, AI tools and the systems behind them.",
"title": "About us: a small Austin marketing crew · Neon Neighbor"
},
"/accessibility": {
"description": "We aim for WCAG 2.2 AA, list what we've tested and what we haven't, and won't claim full conformance until an outside audit says so.",
"title": "Accessibility statement · Neon Neighbor"
},
"/ai-promise": {
"description": "Every AI we build says it's an AI, says when a call is recorded, answers from approved facts and hands off to a person. In your written plan.",
"title": "Our AI promise: the rules every AI follows · Neon Neighbor"
},
"/contact": {
"description": "Tell us the problem in your own words. A real person reads every message and sets up a sit-down to talk it through.",
"title": "Contact a small Austin marketing crew · Neon Neighbor"
},
"/credo": {
"description": "Twelve plain promises about how we work, each linked to the page where we put it into practice. If we ever break one, tell us.",
"title": "Twelve lines we work by · Neon Neighbor"
},
"/faq": {
"description": "What we do, how pricing works, who owns the site, and whether customers know they're talking to AI. Straight answers from a small Austin crew.",
"title": "Questions owners ask before hiring us · Neon Neighbor"
},
"/glossary": {
"description": "CRM, review gating, local SEO, AI disclosure and more, explained the way we'd explain them across a table, with links to where each shows up.",
"title": "Marketing and AI terms in plain words · Neon Neighbor"
},
"/guides": {
"description": "Short, plain guides on Google profiles, reviews, local press, AI phone lines and lead leaks. Each one ends with a checklist you can keep.",
"title": "Free guides for local business owners · Neon Neighbor"
},
"/guides/ai-phone-questions": {
"description": "An AI phone line can help a busy business or embarrass it. Ask these nine questions before you sign anything, with us or anyone else.",
"title": "9 questions before you buy an AI phone line · Neon Neighbor"
},
"/guides/asking-for-reviews": {
"description": "Ask every customer, not just the happy ones. How to get more honest reviews without review gating, rewards or anything review sites forbid.",
"title": "How to ask customers for Google reviews · Neon Neighbor"
},
"/guides/google-profile-afternoon": {
"description": "Most Google Business Profile fixes are free and take minutes: the right main category, real hours, services and photos. A checklist to keep.",
"title": "Fix your Google profile in one afternoon · Neon Neighbor"
},
"/guides/pitch-local-news": {
"description": "Reporters want real stories about their area. Find what's actually new, check every fact, and make your news easy to say yes to.",
"title": "How to pitch your news to a local reporter · Neon Neighbor"
},
"/guides/plug-lead-leaks": {
"description": "Most local businesses need fewer leaks, not more leads. Where calls, forms and quotes usually slip away, and a checklist to fix each one.",
"title": "Where leads leak, and how to plug them · Neon Neighbor"
},
"/how-we-work": {
"description": "A small crew that sits with you, builds it with you and keeps it running with you. AI makes us faster; it never makes the decisions.",
"title": "How we work: people first, AI where it helps · Neon Neighbor"
},
"/industries": {
"description": "Plumbers, HVAC, electricians, roofers, salons, restaurants, artists and more. Pick your trade to see what we'd build first, around your season.",
"title": "Who we help: Austin trades, shops, venues · Neon Neighbor"
},
"/industries/auto-repair": {
"description": "Your bays are full and your phone still rings. Status questions answered, real problems sent to a person, plus websites and reviews.",
"title": "Marketing for auto repair shops, Austin · Neon Neighbor"
},
"/industries/cleaning": {
"description": "Websites, quote forms that ask the right questions, Google profile help and follow-up, for house cleaning, pressure washing and lawn crews.",
"title": "Marketing for cleaning crews, Austin · Neon Neighbor"
},
"/industries/electrical": {
"description": "Clear service pages for every job you take, Google profile help, press and an AI line that says it's AI, for electricians around Austin.",
"title": "Electrician marketing and websites, Austin · Neon Neighbor"
},
"/industries/home-builders": {
"description": "Be the builder people can check out: a clear site, every inquiry logged with lot, timing and style, and follow-up through months of deciding.",
"title": "Marketing for home builders, Austin · Neon Neighbor"
},
"/industries/hvac": {
"description": "Websites, Google profile help, press and an AI line that sorts calls by urgency and says it's AI, for HVAC shops around Austin, before the rush.",
"title": "HVAC marketing and call answering, Austin · Neon Neighbor"
},
"/industries/lighting": {
"description": "Six busy weeks a year, and every call counts. Websites, an AI line that says it's AI, and press, for lighting pros around Austin.",
"title": "Marketing for holiday and landscape lighting · Neon Neighbor"
},
"/industries/musicians": {
"description": "A real artist site with music, shows and a press kit, plus press plans and pitching, for singers and bands. Great songs still need a story.",
"title": "Press and websites for musicians · Neon Neighbor"
},
"/industries/outdoor-living": {
"description": "Websites, project galleries, a chat that answers from your real FAQ, and press, for patio and outdoor living builders around Austin.",
"title": "Marketing for patio and outdoor builders · Neon Neighbor"
},
"/industries/plumbing": {
"description": "Websites, Google profile help, press and an after-hours AI line that says it's AI, for plumbers around Austin. Leaks don't wait for business hours.",
"title": "Plumber marketing and call answering, Austin · Neon Neighbor"
},
"/industries/professional-offices": {
"description": "Websites, press and plain follow-up for insurance agents, accountants, real estate and other offices where trust is the product.",
"title": "Marketing for professional offices, Austin · Neon Neighbor"
},
"/industries/property-management": {
"description": "Every call answered, logged as a ticket and sent to the on-call person, plus websites and owner updates, for property managers around Austin.",
"title": "Call answering for property managers, Austin · Neon Neighbor"
},
"/industries/remodelers": {
"description": "People hire the remodeler whose real before-and-after they can see. Project galleries, Google profile help, and follow-up on the day you set.",
"title": "Marketing for remodelers, Austin · Neon Neighbor"
},
"/industries/restaurants-venues": {
"description": "Websites, a chat that answers hours, menus and events, and press, for restaurants and venues around Austin. The questions never stop.",
"title": "Marketing for restaurants and venues, Austin · Neon Neighbor"
},
"/industries/roofing": {
"description": "After the storm, the first trusted name gets the call. Websites, Google profile help and an AI line that logs every address, for Austin roofers.",
"title": "Roofer marketing and call answering, Austin · Neon Neighbor"
},
"/industries/salons": {
"description": "Your chair is full and your phone still rings. A website, a chat for hours and services, Google profile help and posts, for Austin salons.",
"title": "Marketing for salons, Austin · Neon Neighbor"
},
"/industries/tax-offices": {
"description": "Four months of chaos, eight months of quiet. A website, a chat for documents, hours and fees you set, and follow-up, for tax offices.",
"title": "Marketing for tax offices, Austin · Neon Neighbor"
},
"/industries/vending-retail": {
"description": "A clear site that explains your idea in ten seconds, social posts, press and follow-up, for local shops and vending businesses around Austin.",
"title": "Marketing for local shops, Austin · Neon Neighbor"
},
"/journey": {
"description": "From the first hello to a year later, stage by stage: what you do, what we do and what the AI does. Your timing is agreed in writing first.",
"title": "What working with us looks like · Neon Neighbor"
},
"/mystery-shop": {
"description": "With your OK, a person contacts your business the way a customer would, then tells you plainly what happened and what to fix first.",
"title": "Mystery shop of your calls and forms · Neon Neighbor"
},
"/nine-pm": {
"description": "Follow one after-hours leak from three points of view: the homeowner, the business owner, and what we built to answer the call.",
"title": "Austin at 9 p.m.: one night, three views · Neon Neighbor"
},
"/pricing": {
"description": "We don't post package prices. After a first conversation, Amy sets the price for your problem and puts it in writing before any work starts.",
"title": "Pricing, set in writing for your problem · Neon Neighbor"
},
"/privacy": {
"description": "What this site does with what you type, where it goes and how long it stays. We don't sell your data or use ad trackers.",
"title": "Privacy policy, in plain words · Neon Neighbor"
},
"/products/ads": {
"description": "A plain answer on whether ads make sense yet. If they do: the ad, a landing page and tracking built together, with you setting the spend.",
"title": "Google ads and campaigns, set up plainly · Neon Neighbor"
},
"/products/ai-avatar": {
"description": "Short videos made from your own recorded likeness and approved scripts, only with your written OK, and every one labelled as AI.",
"title": "AI avatar videos, made only with your OK · Neon Neighbor"
},
"/products/ai-crm": {
"description": "Every customer, call, form and job in one list, with a short note after each conversation, so your team sees the history before every callback.",
"title": "AI CRM with a note after every call · Neon Neighbor"
},
"/products/ai-phone": {
"description": "An after-hours line in your business's name. It says it's an AI, answers the questions you approved, takes the details, and a person calls back.",
"title": "AI receptionist that says it's an AI · Neon Neighbor"
},
"/products/ai-search": {
"description": "Every month, a person asks the major AI tools about your trade and town, saves the answers word for word, and we fix the facts they read from.",
"title": "How AI tools describe your business · Neon Neighbor"
},
"/products/automations": {
"description": "Form to CRM, call to ticket, ticket to alert: the hand-offs your team does by hand, done by rules you can read and logged every time.",
"title": "Business automations you can read · Neon Neighbor"
},
"/products/calendar": {
"description": "Callback windows and visits in one calendar your team can see. The AI can suggest a time; a person confirms every booking.",
"title": "Shared calendar for callbacks and visits · Neon Neighbor"
},
"/products/call-capture": {
"description": "See which yard sign, truck, flyer, ad or page made your phone ring, and what happened to each call, on one plain page.",
"title": "Call tracking for local businesses · Neon Neighbor"
},
"/products/call-insights": {
"description": "Your calls and chats grouped by topic, so you see the questions people ask most, and we fix your site, profile and scripts to answer them.",
"title": "Call insights: what customers ask most · Neon Neighbor"
},
"/products/care-plan": {
"description": "A real person checks in every month, makes the changes you ask for, and fixes anything we built that breaks. What that covers is written down first.",
"title": "Monthly website and AI care plan · Neon Neighbor"
},
"/products/commercials": {
"description": "A short spot made from your real work and story, with a script you approve first and AI-made scenes labelled honestly.",
"title": "Short commercials and AI-made video ads · Neon Neighbor"
},
"/products/custom-agents": {
"description": "Tell us the job that eats your evenings. We test with you whether AI can honestly help, build it step by step, and say so if it can't.",
"title": "Custom AI helpers for one tough job · Neon Neighbor"
},
"/products/dashboards": {
"description": "The few numbers that matter to you, like calls, leads and callbacks, on one plain page, read together with you every month.",
"title": "Simple dashboards: calls, leads, callbacks · Neon Neighbor"
},
"/products/email-assistant": {
"description": "It sorts your new email by what each one needs and drafts replies in your voice. A person edits and sends every one.",
"title": "AI email assistant that drafts replies · Neon Neighbor"
},
"/products/email-sequences": {
"description": "A short series of welcome and follow-up emails, written with you, approved before it starts, and sent only to people who signed up.",
"title": "Welcome and follow-up email sequences · Neon Neighbor"
},
"/products/google-profile": {
"description": "Your categories, hours, services and photos on Google, fixed once and checked every month, with a record of every change.",
"title": "Google Business Profile management · Neon Neighbor"
},
"/products/integrations": {
"description": "The tools you already use, connected through their official connections, with a plain answer when a connection doesn't exist.",
"title": "Integrations with the tools you use · Neon Neighbor"
},
"/products/landing-pages": {
"description": "One fast page for one offer, like a season, an event or a new service, with one clear thing to do, switched off cleanly when it ends.",
"title": "Landing pages for seasonal offers and ads · Neon Neighbor"
},
"/products/launch-publicity": {
"description": "A dated plan for the weeks before your opening, launch or show, the day itself and the week after, with Amy pitching the people who cover it.",
"title": "Launch and event publicity plan · Neon Neighbor"
},
"/products/local-seo": {
"description": "A real page for each town and job you actually cover, written with you, plus the plain fixes search tools check on every page.",
"title": "Local SEO and service-area pages · Neon Neighbor"
},
"/products/media-kit": {
"description": "One page on your own site with the facts, photos and contacts a reporter needs, so they don't have to wait on you.",
"title": "Media kit and online pressroom · Neon Neighbor"
},
"/products/meeting-notes": {
"description": "A short summary and to-do list from site visits and calls, only when everyone agrees to be recorded, attached to the customer's record.",
"title": "AI notes for site visits and calls · Neon Neighbor"
},
"/products/messaging": {
"description": "One clear sentence about what you do, built from what your customers already say, plus the lines that back it up on your site, truck and profile.",
"title": "Messaging and positioning for your business · Neon Neighbor"
},
"/products/notifications": {
"description": "Urgent requests go to whoever is on call. Everything else waits for a morning summary. You decide what counts as urgent.",
"title": "Smart notifications for urgent requests · Neon Neighbor"
},
"/products/press-releases": {
"description": "Real news, checked with you, written the way editors read, and sent by Amy to the reporters who cover it. Editors decide what runs.",
"title": "Press release writing for small business · Neon Neighbor"
},
"/products/redesign": {
"description": "A page-by-page look at what broke and why, then a plain answer: fix what's worth keeping, and rebuild only where that costs you less.",
"title": "Website redesign and rescue · Neon Neighbor"
},
"/products/review-requests": {
"description": "A simple review ask that goes to every customer after the job, and a reply drafted for every review, which you approve and post. No gating.",
"title": "Review requests and review reply drafts · Neon Neighbor"
},
"/products/seo-blog": {
"description": "Posts that answer the questions your customers really ask, drafted from your real jobs, edited by a person and approved by you.",
"title": "SEO blog posts from your real jobs · Neon Neighbor"
},
"/products/showcases": {
"description": "A gallery, product tour or 3D view of your real projects, with the story behind each job, so customers can picture theirs.",
"title": "Project galleries and interactive showcases · Neon Neighbor"
},
"/products/smart-forms": {
"description": "A short website form that asks for what you need to quote, photos too, so the first call is about the job.",
"title": "Quote forms that ask the right questions · Neon Neighbor"
},
"/products/smart-tickets": {
"description": "Every call, form and text becomes a ticket with an owner and a due date, so no request depends on whoever remembers.",
"title": "Smart tickets for every call and form · Neon Neighbor"
},
"/products/social-posts": {
"description": "A month of posts planned around your season and your real jobs, drafted in your voice, and scheduled only after you say yes.",
"title": "Social media posts written in your voice · Neon Neighbor"
},
"/products/text-replies": {
"description": "When a customer texts your business number, it replies, says it's an AI and answers the questions you approved. It never texts anyone first.",
"title": "AI text replies to customers who text you · Neon Neighbor"
},
"/products/virtual-receptionist": {
"description": "One phone line for several businesses. It works out which one the caller wants, answers from its facts, and sends the summary to the right person.",
"title": "AI receptionist for more than one business · Neon Neighbor"
},
"/products/voice-assistant": {
"description": "Visitors tap the mic and talk. It says it's an AI first, answers from your approved facts, and turns the rest into a callback a person makes.",
"title": "Website voice assistant that says it's AI · Neon Neighbor"
},
"/products/web-chat": {
"description": "A chat on your site that answers from your own approved facts, says it's an AI, and hands anything it can't answer to a person.",
"title": "Website chat that says it's an AI · Neon Neighbor"
},
"/products/website-builder": {
"description": "A fast site you own, written in your words and built on your screen, so you see every change before anyone else does.",
"title": "A custom website you own, built with you · Neon Neighbor"
},
"/see-it-work": {
"description": "Call a live AI phone line, open live websites, follow a customer through everything we build, or draft a plan. Every demo says what it is.",
"title": "See it work: live demos and samples · Neon Neighbor"
},
"/services": {
"description": "Press, local search, websites, AI helpers and follow-up systems: 37 things we build across 8 services. Start with one problem, add the rest later.",
"title": "Marketing, websites and AI services · Neon Neighbor"
},
"/services/ai-agents": {
"description": "A website chat, quote drafts, an inbox helper and a staff assistant that knows your price sheet. Each one says it's AI and waits for your OK.",
"title": "AI helpers for small business · Neon Neighbor"
},
"/services/care": {
"description": "We check your site, profiles and AI helpers every month, make the changes you ask for, and fix anything we built that breaks.",
"title": "Website care after launch, every month · Neon Neighbor"
},
"/services/content-video": {
"description": "Posts, photos, short videos and AI-made commercials, planned with you, drafted for your OK, and labelled as AI-made where it matters.",
"title": "Social posts, photos and AI-made video ads · Neon Neighbor"
},
"/services/front-desk": {
"description": "When you're closed, an AI line answers in your name, says it's an AI and that the call is recorded, takes the details, and a person calls back.",
"title": "After-hours AI answering for contractors · Neon Neighbor"
},
"/services/get-found": {
"description": "Your Google profile, listings and site kept accurate, plus a monthly check of what AI tools say about you. Nobody can promise rankings.",
"title": "Local SEO and Google profile help, Austin · Neon Neighbor"
},
"/services/spotlight": {
"description": "We find the real story in your business, write it straight and pitch it to the Austin reporters who cover it. Editors decide what runs.",
"title": "Local PR and press for small business · Neon Neighbor"
},
"/services/systems": {
"description": "Calls, forms and messages land in one place with an owner and a due date, plus a plain monthly report of what came in and what happened.",
"title": "Lead follow-up systems for local businesses · Neon Neighbor"
},
"/services/websites": {
"description": "We build your site with you, screen by screen: fast on phones, in your words, and yours to own when it's done. Redesigns and rescues too.",
"title": "Website design for Austin local businesses · Neon Neighbor"
},
"/sitemap": {
"description": "Every page on this site in one place: services, the trades we help, free tools, guides, our work and how we work.",
"title": "Site map: every page · Neon Neighbor"
},
"/start": {
"description": "Answer four quick questions and a draft plan builds right on the page. Not a quote: prices are set in writing after a short conversation.",
"title": "Build a draft marketing plan in four taps · Neon Neighbor"
},
"/terms": {
"description": "The promises behind every project, in eight lines: prices in writing, you own what we build, and a written agreement before any work starts.",
"title": "Terms, in plain words · Neon Neighbor"
},
"/tools": {
"description": "Missed-call math, a Google profile checkup, a review reply drafter and more. No sign-up. The AI ones say they're AI and only write drafts.",
"title": "Free tools for local businesses · Neon Neighbor"
},
"/tools/agency-scorecard": {
"description": "Twelve questions to ask any marketing agency before you hire, us included, like who owns your website. Get the answers in writing.",
"title": "Agency scorecard: 12 questions to ask · Neon Neighbor"
},
"/tools/blog-ideas": {
"description": "Turn the questions your customers ask into five blog post ideas for your site. Free, with no sign-up; you write and approve every post.",
"title": "Free blog post idea generator · Neon Neighbor"
},
"/tools/lead-leak-check": {
"description": "Eight yes-or-no questions that show where calls, forms and quotes slip away, and what fixes each leak. A free checklist with no sign-up.",
"title": "Lead-leak check: eight quick questions · Neon Neighbor"
},
"/tools/lit-up": {
"description": "Type your business name and watch it light up as a neon sign, with a tagline, a local news angle, a first post and a sample phone greeting.",
"title": "See your business name in neon lights · Neon Neighbor"
},
"/tools/missed-call-math": {
"description": "Enter missed calls a week, how many would book and your average job. See your own estimate of what unanswered calls may cost. No sign-up.",
"title": "Missed call calculator for contractors · Neon Neighbor"
},
"/tools/press-room": {
"description": "Walk through how a press pitch gets built: facts, angles, a press kit and a pitch draft. An interactive example; nothing is sent to anyone.",
"title": "PR campaign practice room · Neon Neighbor"
},
"/tools/profile-checkup": {
"description": "A free 10-question self-check of your Google profile basics, like hours, categories, services and photos, with a to-do list. No sign-up.",
"title": "Google Business Profile checklist · Neon Neighbor"
},
"/tools/quote-card": {
"description": "Turn a real customer review into a card you can share, made right on the page. Real reviews only, with the customer's OK.",
"title": "Review quote card maker · Neon Neighbor"
},
"/tools/review-reply": {
"description": "Paste a customer review and get a polite reply draft in your voice, to edit and post yourself. Free, with no sign-up.",
"title": "Free review response generator · Neon Neighbor"
},
"/tools/story-finder": {
"description": "Say what your business does and what's new, and get three story ideas a local reporter might want. Editors decide what runs.",
"title": "Free press story idea finder · Neon Neighbor"
},
"/trust": {
"description": "Who owns what, how our AI behaves, how we handle messages and access, and what we won't do for anyone. The final terms go in writing first.",
"title": "Trust center: what you can hold us to · Neon Neighbor"
},
"/use-cases": {
"description": "Real problems local owners have, and what we'd build for each, from after-hours calls to slow follow-up. Patterns, not client stories.",
"title": "Use cases by problem, across 17 trades · Neon Neighbor"
},
"/work": {
"description": "Websites, AI phone lines, a receptionist for three businesses, commercials and press plans. Each case says if it's live, built, in progress or a plan.",
"title": "Our work, honestly labelled · Neon Neighbor"
},
"/work/artist-press-plan": {
"description": "An audit of streaming, social and press, a release-week plan and pitch list, and an artist site and press kit plan for a singer-songwriter.",
"title": "A press plan for a Nashville singer · Neon Neighbor"
},
"/work/clg-quote-site": {
"description": "A phone-first site for Christmas Light Guys in Austin, with a step-by-step estimate request that lands in the owner's inbox.",
"title": "A holiday-lights site with a quick estimate · Neon Neighbor"
},
"/work/fridge-commercial": {
"description": "A TV-style spot for The Fridge Vending, made with AI tools from real product photos, from a script and shot list the owner approved.",
"title": "A 30-second AI-made commercial · Neon Neighbor"
},
"/work/fridge-vending-site": {
"description": "A fast, animated site built from scratch for The Fridge Vending in Austin, so office managers get the idea of a no-cost cooler in seconds.",
"title": "Website for a smart-vending company · Neon Neighbor"
},
"/work/holiday-lights-ai-line": {
"description": "A live pilot for Christmas Light Guys in Austin: an after-hours line that says it's an AI, takes the details, and hands every call to the team.",
"title": "AI phone line for a holiday-lights crew · Neon Neighbor"
},
"/work/press-record": {
"description": "Stories Amy found, wrote and pitched that were picked up by the Associated Press, with what this case can show and what it can't.",
"title": "Press record: stories on the AP wire · Neon Neighbor"
},
"/work/tax-office-rescue": {
"description": "A failed plugin update took down a tax office's design, menu and phone numbers. We traced it and brought back tap-to-call for both offices.",
"title": "A tax office website, back online · Neon Neighbor"
},
"/work/this-site": {
"description": "How we built our own site: hand-built pages with no template, a chat assistant that says what it is, and a scroll-driven 3D film of Austin.",
"title": "This website and its 3D film · Neon Neighbor"
},
"/work/three-business-receptionist": {
"description": "One owner, three businesses, one phone line. The assistant works out which business the caller wants, says it's AI, and never calls first.",
"title": "One AI receptionist for three businesses · Neon Neighbor"
}
};
// Goes to a page: a new history entry and a page transition, or a fresh render if it's the page already shown.
function navTo(href) {
  const path = toPath(href);
  if (!path) { location.href = href; return; }
  if (path === routePath()) { render(); return; }
  history.pushState(null, "", path);
  withTransition((vt) => render({ vt }), { motionOff });
}
// Old links such as /#/tools (bookmarks, other sites, the artifact) are swapped for /tools without a reload.
function legacyHash() {
  const path = location.hash.startsWith("#/") && toPath(location.hash);
  if (!path) return false;
  history.replaceState(history.state, "", path + location.search);
  return true;
}
// Links read as real paths, so a crawler, a copied link and "open in new tab" all get the page itself.
function linkPaths(root) {
  const fix = (a) => { const p = toPath(a.getAttribute("href")); if (p) a.setAttribute("href", p); };
  if (root.matches?.('a[href^="#/"]')) fix(root);
  root.querySelectorAll?.('a[href^="#/"]').forEach(fix);
}
// A plain left click on a link to one of our pages swaps the page in place instead of reloading.
function followLink(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.("a[href]");
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
  const path = toPath(a.getAttribute("href"));
  if (!path) return;
  e.preventDefault();
  navTo(path);
}
function render(opts = {}) {
  const pre = first && $("#main").hasAttribute("data-prerendered");
  const keepPlace = opts.keepPlace === true || pre; const y = scrollY;
  const p = parts();
  if (p[0] === "main") return;
  const fn = Object.hasOwn(PAGES, p[0]) ? PAGES[p[0]] : PAGES["404"];
  const page = fn(p);
  window.__closeMenus?.();
  cleanup?.(); cleanup = null;
  const main = $("#main");
  main.innerHTML = page.html;
  if (pre) {
    main.removeAttribute("data-prerendered");
    $$(".rv", main).forEach((e) => { if (e.getBoundingClientRect().top < innerHeight) e.classList.add("in"); });
  }
  main.classList.remove("pg-enter"); void main.offsetWidth; if (!first && !opts.vt) main.classList.add("pg-enter");
  // A search title and description written for this page, if seo.json has one; otherwise its own title and lead.
  const seo = Object.hasOwn(SEO, routePath()) ? SEO[routePath()] : {};
  document.title = seo.title || (p[0] === "home" ? page.title : `${page.title} · ${BRAND.name}`);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = seo.description || ($(".lead", main)?.textContent.trim() || BRAND.line).slice(0, 160);
  pageDark = !!page.dark; $("#header").classList.toggle("dark", pageDark); window.__solid?.();
  const top = { industries: "who", services: "services", products: "services", tools: "tools", guides: "tools", work: "work" }[p[0]] || null;
  $$("[data-menu]").forEach((b) => b.toggleAttribute("data-here", b.dataset.menu === top));
  $$("[data-nav]").forEach((a) => (a.dataset.nav === p[0] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  cleanup = page.mount?.(main) || null;
  heroArt(main, p); fillRows(main); aiLabels(main);
  $$("[data-cta-form]", main).forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); plan.name = new FormData(f).get("b")?.toString().trim() || plan.name; navTo("#/start"); }));
  initReveals(main);
  const target = page.anchor && document.getElementById(page.anchor);
  // K7: hash routing never matches :target, so deep-linked items get a class (and open, if they are <details>).
  if (target) { target.classList.add("is-target"); if (target.tagName === "DETAILS") target.open = true; }
  if (keepPlace) scrollTo(0, y);
  else if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto", block: "start" }));
  else scrollTo(0, 0);
  if (!first && !keepPlace) main.focus({ preventScroll: true });
  first = false;
  // The route this render drew, written as #/path as in the source build. Tests wait on this.
  drawn = routePath();
  main.dataset.route = "#" + drawn;
  window.__chrome?.();
}

// Paper heroes with nothing beside the headline get a photo panel and one true line from HERO_ART.
function heroArt(main, parts) {
  const hero = main.querySelector(":scope > .page-hero.p-grain");
  const wrap = hero?.querySelector(":scope > .wrap");
  if (!wrap || wrap.classList.contains("ph-split")) return;
  // Own keys only: a route like #/constructor must not find Object.prototype.constructor.
  const own = (k) => (Object.hasOwn(HERO_ART, k) ? HERO_ART[k] : null);
  const art = own(parts.filter(Boolean).join("/")) || own(parts[0]);
  if (!art) return;
  const [name, ic, line] = art;
  const copy = document.createElement("div");
  copy.className = "ph-copy";
  copy.append(...wrap.childNodes);
  wrap.append(copy);
  wrap.classList.add("ph-split"); hero.classList.add("ph-hero");
  wrap.insertAdjacentHTML("beforeend", `<figure class="ph-art">${photo(name, { sizes: "(max-width: 1099px) 100vw, 44vw", decor: true, eager: true })}<figcaption><span class="ic">${icon(ic)}</span><span>${esc(line)}</span></figcaption></figure>`);
}

// No card grid ends in a hole: when the last row is short, its last card stretches across the gap.
// Only even grids of alike cards are touched; grids that place their own spans are left alone.
const FILL_SKIP = ".mock, .rec, .f-cols, .ph-split, form, [aria-hidden='true']";
function fillRows(root = $("#main")) {
  if (!root) return;
  $$(".rf-fill", root).forEach((el) => { el.classList.remove("rf-fill"); el.style.removeProperty("grid-column"); });
  for (const g of root.querySelectorAll("div, ul, ol, dl")) {
    if (g.children.length < 3 || g.closest(FILL_SKIP)) continue;
    const cs = getComputedStyle(g);
    if (cs.display !== "grid") continue;
    const tracks = cs.gridTemplateColumns.split(" ").filter(Boolean).map((x) => Math.round(parseFloat(x)));
    if (tracks.length < 2 || Math.max(...tracks) - Math.min(...tracks) > 2) continue;
    const kids = [...g.children].filter((k) => !k.hidden && k.offsetParent !== null);
    const first = kids[0];
    if (!first || !kids.every((k) => k.tagName === first.tagName && k.classList[0] === first.classList[0])) continue;
    if (kids.some((k) => getComputedStyle(k).gridColumnEnd !== "auto")) continue;
    const rem = kids.length % tracks.length;
    if (!rem) continue;
    const last = kids[kids.length - 1];
    last.classList.add("rf-fill");
    last.style.gridColumn = `span ${tracks.length - rem + 1}`;
  }
}
let fillTimer = 0;
const refill = () => { clearTimeout(fillTimer); fillTimer = setTimeout(() => fillRows(), 120); };
addEventListener("resize", refill);
document.addEventListener("click", (e) => { if (e.target.closest("#main button")) refill(); });

// K23: one reveal observer per page, plus a watcher that hands it any .rv element added later
// (swapped panels, tool output), so nothing can stay invisible because a caller forgot to register it.
let revealIO = null; let revealMO = null;
function revealEls(els) {
  if (!revealIO) { els.forEach((e) => e.classList.add("in")); return; }
  els.forEach((e) => revealIO.observe(e));
}
function initReveals(main) {
  revealIO?.disconnect(); revealMO?.disconnect();
  revealIO = motionOff() || !("IntersectionObserver" in window) ? null
    : new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  revealEls($$(".rv:not(.in)", main));
  revealMO = new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    revealEls([...(n.matches(".rv:not(.in)") ? [n] : []), ...n.querySelectorAll(".rv:not(.in)")]);
  })));
  revealMO.observe(main, { childList: true, subtree: true });
}
// Kept for callers that insert content themselves; the watcher above makes it optional.
function observeReveals(root) { revealEls($$(".rv:not(.in)", root)); }

// K25: cross-check the data once at boot. Unknown icons, sample screens, photos, product slugs or pages
// used to fall back silently; now each one is listed in a console warning and on window.__dataProblems.
function checkData() {
  const out = [];
  const need = (ok, what) => { if (!ok) out.push(what); };
  const page = (h) => { const k = h.replace(/^#\/?/, "").split("/")[0] || "home"; return k === "home" || Object.hasOwn(PAGES, k); };
  [...PILLARS, ...SERVICES, ...PRODUCTS, ...INDUSTRIES, ...TOOLS].forEach((x) => need(!x.icon || ICONS[x.icon], `icon "${x.icon}" (${x.slug})`));
  SITE_PAGES.forEach(([t, h, ic]) => { need(ICONS[ic], `icon "${ic}" (search: ${t})`); need(page(h), `page ${h} (search: ${t})`); });
  NAV_LINKS.forEach(([t, h]) => need(SITE_PAGES.some(([, sh]) => sh === h), `nav link ${h} missing from the page registry`));
  Object.keys(PAGES).filter((k) => !["404", "main", "home", "products", "services", "industries", "work", "guides", "tools"].includes(k))
    .forEach((k) => need(SITE_PAGES.some(([, h]) => h === `#/${k}`), `page #/${k} missing from the page registry`));
  [...PILLARS, ...SERVICES, ...PRODUCTS, ...NINE_PM.steps].forEach((x) => need(!x.mock || x.mock === "call" || mocks[x.mock], `sample screen "${x.mock}"`));
  Object.keys(mocks).forEach((k) => need(MOCK_ALT[k], `no description for sample screen "${k}"`));
  [...INDUSTRIES, ...WORK].forEach((x) => need(!x.photo || PHOTOS[x.photo], `photo "${x.photo}" (${x.slug})`));
  [...Object.values(SERVICE_MEDIA).flat(), ...Object.values(PRODUCT_PHOTO), ...AI_PHOTOS].forEach((s) => need(PHOTOS[s], `photo "${s}"`));
  Object.keys(PRODUCT_PHOTO).forEach((s) => need(PRD[s], `PRODUCT_PHOTO key "${s}"`));
  Object.entries(SOLUTIONS).forEach(([k, list]) => { need(IND[k], `SOLUTIONS trade "${k}"`); list.forEach(([, , p]) => need(!p || PRD[p], `product "${p}" (solutions: ${k})`)); });
  [...LIT_GOALS.flatMap((g) => g.products), ...NINE_PM.steps.flatMap((s) => s.products)].forEach((p) => need(PRD[p], `product "${p}"`));
  INDUSTRIES.forEach((i) => { need(SEASONS[i.slug], `season for ${i.slug}`); need(LIT_UP[i.slug], `lit-up lines for ${i.slug}`); i.services.forEach((s) => need(SVC[s], `service "${s}" (${i.slug})`)); });
  need(NINE_PM.steps.every((s) => s.time && s.t && s.homeowner && s.owner), "night story step missing a field");
  BUILDER.demo.forEach((d) => { need(IND[d.trade] && LIT_UP[d.trade], `builder sample trade "${d.trade}"`); need(BUILDER.looks.some(([k]) => k === d.look), `builder look "${d.look}"`); });
  PROBLEMS.forEach((x) => need(PHOTOS[PROBLEM_PHOTO[x.fix]], `problem photo for "${x.fix}"`));
  [...Object.values(OUTCOME_PHOTO), ...Object.values(SIGNAL_PHOTO)].forEach((s) => need(PHOTOS[s], `photo "${s}"`));
  OUTCOMES.forEach((o) => need(OUTCOME_PHOTO[o.key], `outcome photo for "${o.key}"`)); SIGNALS.forEach((s) => need(SIGNAL_PHOTO[s.key], `signal photo for "${s.key}"`));
  LIVE_WORK.forEach((x) => { need(WRK[x.work] && WRK[x.work].status === x.status && (x.kind === "call" || WRK[x.work].link === x.url), `live work case "${x.work}" (status and link match)`); need(x.kind === "call" ? PHOTOS[x.photo] && LIVE_LINE.tel : PHOTOS[x.shot] && /^https:\/\//.test(x.url), `live work "${x.title}"`); });
  Object.entries(PRODUCT_DEEP).forEach(([k, v]) => { need(PRD[k], `PRODUCT_DEEP key "${k}"`); need(v.gets.length === 6 && v.steps.length === 3, `PRODUCT_DEEP "${k}" shape`); v.gets.forEach(([ic]) => need(ICONS[ic], `icon "${ic}" (${k})`)); });
  CALL_SAMPLE.calls.forEach((c) => need(CALL_SAMPLE.sources[c[1]], `call sample source ${c[1]}`)); PLAN_NEXT.forEach(([ic]) => need(ICONS[ic], `icon "${ic}" (plan next)`));
  window.__dataProblems = out;
  if (out.length) console.warn(`[data check] ${out.length} problem(s):\n- ${out.join("\n- ")}`);
}

function boot() {
  document.documentElement.classList.add("js");
  loadMotionPref();
  renderShell();
  renderChat();
  renderCallDialog();
  renderSearch();
  renderChrome();
  renderGlow();
  document.body.insertAdjacentHTML("beforeend", '<div class="beam" aria-hidden="true"></div>');
  legacyHash();
  // Back and forward. A jump to an in-page #fragment fires popstate too, but leaves the page as it is.
  addEventListener("popstate", () => { if (routePath() !== drawn) withTransition((vt) => render({ vt }), { motionOff }); });
  addEventListener("hashchange", () => { if (legacyHash()) withTransition((vt) => render({ vt }), { motionOff }); });
  document.addEventListener("click", followLink);
  linkPaths(document.body);
  new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && linkPaths(n)))).observe(document.body, { childList: true, subtree: true });
  initPointerFx({ motionOff });
  render();
  checkData();
}
boot();
