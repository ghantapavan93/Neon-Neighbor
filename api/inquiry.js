/**
 * POST /api/inquiry
 *
 * Emails the site's two forms ("Send my plan" and "Contact") to the agency inbox.
 * The endpoint stays off until RESEND_API_KEY, INQUIRY_TO and INQUIRY_FROM are set.
 * Until then it answers 503, and the page tells the visitor plainly that nothing was sent.
 *
 * Nothing is stored, and no visitor details are logged.
 */

const LIMITS = { name: 100, contact: 200, business: 120, time: 40, message: 4000, plan: 8000 };
const KINDS = new Set(["plan", "contact"]);
const TIMES = new Set(["Any time", "Mornings", "Afternoons", "Evenings"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_URL = "https://api.resend.com/emails";

/** Trims a string and removes control characters. Long fields keep their line breaks. */
function clean(value, multiline) {
  if (typeof value !== "string") return "";
  const control = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return value.replace(control, "").trim();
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
    contact: field("contact", { required: kind === "plan" }),
    business: field("business"),
    time: field("time"),
    message: field("message", { required: kind === "contact", multiline: true }),
    plan: field("plan", { multiline: true }),
  };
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
    data.contact && `Reach them at: ${data.contact}`,
    data.time && `Best time for a call: ${data.time}`,
    data.message && `\n${data.message}`,
    data.plan && `\n--- Their plan ---\n${data.plan}`,
  ].filter(Boolean).join("\n");
  return { subject: subject.slice(0, 150), text };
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

  const body = req.body;
  // People never see the "website" field; bots fill it in. Answer as if sent, and drop it.
  if (body && typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ ok: true });
  }

  const { errors, data } = validate(body);
  if (errors.length) return res.status(400).json({ ok: false, error: "invalid", fields: errors });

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
      console.error(`inquiry: email provider answered ${sent.status}`);
      return res.status(502).json({ ok: false, error: "send_failed" });
    }
  } catch (err) {
    console.error(`inquiry: email provider unreachable (${err.name})`);
    return res.status(502).json({ ok: false, error: "send_failed" });
  }

  return res.status(200).json({ ok: true });
}
