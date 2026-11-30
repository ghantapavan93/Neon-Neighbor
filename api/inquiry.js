/**
 * POST /api/inquiry
 *
 * Emails the site's two forms ("Send my plan" and "Contact") to the agency inbox.
 * The endpoint stays off until RESEND_API_KEY, INQUIRY_TO and INQUIRY_FROM are set.
 * Until then it answers 503, and the page tells the visitor plainly that nothing was sent.
 *
 * Every inquiry must carry a way to reply: an email address or a phone number.
 * Requests are size-capped, rate-limited per address, and an identical inquiry sent twice
 * within a few minutes is emailed once.
 *
 * Nothing is stored, and no visitor details are logged.
 */

import { createHash } from "node:crypto";

const LIMITS = { name: 100, contact: 200, business: 120, time: 40, message: 4000, plan: 8000 };
const KINDS = new Set(["plan", "contact"]);
const TIMES = new Set(["Any time", "Mornings", "Afternoons", "Evenings"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS = /^[\d\s()+.-]+$/;
const RESEND_URL = "https://api.resend.com/emails";

/** Largest request body accepted, in bytes. The longest valid body is well under this. */
export const MAX_BODY_BYTES = 16_000;
/** Requests allowed from one address per window. */
export const RATE = { max: 5, windowMs: 10 * 60 * 1000 };
/** How long an identical inquiry counts as a repeat. */
export const REPEAT_MS = 10 * 60 * 1000;

// Best-effort, per-instance memory. A serverless instance can restart or scale out, so this bounds
// abuse and double-clicks; it is not a hard global quota. Keys are hashes, never raw visitor details.
const recentByAddress = new Map();
const recentInquiries = new Map();

const hash = (value) => createHash("sha256").update(value).digest("hex");

/** Trims a string and removes control characters. Long fields keep their line breaks. */
function clean(value, multiline) {
  if (typeof value !== "string") return "";
  const control = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return value.replace(control, "").trim();
}

/** True for an email address, or a phone number with 7 to 15 digits. */
export function isReplyChannel(value) {
  if (EMAIL.test(value)) return true;
  const digits = (value.match(/\d/g) || []).length;
  return PHONE_CHARS.test(value) && digits >= 7 && digits <= 15;
}

/** Checks a request body. Returns the cleaned fields and the names of any bad ones. */
export function validate(body) {
  if (!body || typeof body !== "object") return { errors: ["body"], data: null };
  const errors = [];
  const kind = KINDS.has(body.kind) ? body.kind : null;
  if (!kind) errors.push("kind");

  const field = (key, { required = false, multiline = false } = {}) => {
    const value = clean(body[key], multiline);
    if ((required && !value) || value.length > LIMITS[key]) errors.push(key);
    return value;
  };
  const data = {
    kind,
    name: field("name", { required: true }),
    contact: field("contact", { required: true }),
    business: field("business"),
    time: field("time"),
    message: field("message", { required: kind === "contact", multiline: true }),
    plan: field("plan", { multiline: true }),
  };
  if (data.contact && !isReplyChannel(data.contact)) errors.push("contact");
  if (data.time && !TIMES.has(data.time)) errors.push("time");
  return { errors: [...new Set(errors)], data };
}

/** Builds a plain-text email from validated fields. */
export function compose(data) {
  const what = data.kind === "plan" ? "Plan" : "Message";
  const subject = `${what} from ${data.name}${data.business ? `, ${data.business}` : ""}`;
  const text = [
    `Name: ${data.name}`,
    data.business && `Business: ${data.business}`,
    `Reach them at: ${data.contact}`,
    data.time && `Best time for a call: ${data.time}`,
    data.message && `\n${data.message}`,
    data.plan && `\n--- Their plan ---\n${data.plan}`,
  ].filter(Boolean).join("\n");
  return { subject: subject.slice(0, 150), text };
}

/** Records a request from this address. Returns false once the address is over its limit. */
function allowRequest(address, now) {
  const key = hash(address);
  const recent = (recentByAddress.get(key) || []).filter((t) => now - t < RATE.windowMs);
  recent.push(now);
  recentByAddress.set(key, recent);
  if (recentByAddress.size > 5000) {
    for (const [k, times] of recentByAddress) if (now - times[times.length - 1] >= RATE.windowMs) recentByAddress.delete(k);
  }
  return recent.length <= RATE.max;
}

/** A fingerprint of what the visitor wrote, so the same words sent twice count as one inquiry. */
const inquiryKey = (data) => hash(JSON.stringify([data.kind, data.name, data.contact, data.message, data.plan]));

/** True if this exact inquiry was sent, or is being sent, a moment ago. */
function seenRecently(key, now) {
  for (const [k, t] of recentInquiries) if (now - t >= REPEAT_MS) recentInquiries.delete(k);
  return recentInquiries.has(key);
}

function clientAddress(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.headers["x-real-ip"] || req.socket?.remoteAddress || "unknown";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const { RESEND_API_KEY: key, INQUIRY_TO: to, INQUIRY_FROM: from } = process.env;
  if (!key || !to || !from) return res.status(503).json({ ok: false, error: "not_configured" });

  if (!String(req.headers["content-type"] || "").includes("application/json")) {
    return res.status(415).json({ ok: false, error: "json_only" });
  }
  const declared = Number(req.headers["content-length"] || 0);
  const body = req.body;
  if (declared > MAX_BODY_BYTES || JSON.stringify(body ?? null).length > MAX_BODY_BYTES) {
    return res.status(413).json({ ok: false, error: "too_large" });
  }

  const now = Date.now();
  if (!allowRequest(clientAddress(req), now)) {
    res.setHeader("Retry-After", String(Math.ceil(RATE.windowMs / 1000)));
    return res.status(429).json({ ok: false, error: "too_many_requests" });
  }

  // People never see the "website" field; bots fill it in. Answer as if sent, and drop it.
  if (body && typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ ok: true });
  }

  const { errors, data } = validate(body);
  if (errors.length) return res.status(400).json({ ok: false, error: "invalid", fields: errors });

  // A double-click or a resend of the same words gets the same answer, and one email.
  // The key is held while sending and dropped if sending fails, so a real retry still goes through.
  const repeatKey = inquiryKey(data);
  if (seenRecently(repeatKey, now)) return res.status(200).json({ ok: true });
  recentInquiries.set(repeatKey, now);

  const { subject, text } = compose(data);
  const replyTo = EMAIL.test(data.contact) ? data.contact : undefined;

  try {
    const sent = await fetch(RESEND_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text, ...(replyTo && { reply_to: replyTo }) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!sent.ok) {
      recentInquiries.delete(repeatKey);
      console.error(`inquiry: email provider answered ${sent.status}`);
      return res.status(502).json({ ok: false, error: "send_failed" });
    }
  } catch (err) {
    recentInquiries.delete(repeatKey);
    console.error(`inquiry: email provider unreachable (${err.name})`);
    return res.status(502).json({ ok: false, error: "send_failed" });
  }

  return res.status(200).json({ ok: true });
}
