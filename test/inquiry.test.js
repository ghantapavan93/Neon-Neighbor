// Tests for POST /api/inquiry. The email provider is mocked, so nothing leaves the machine.
// Run with: npm test
import { test, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import handler, { validate, compose, isReplyChannel, MAX_BODY_BYTES, RATE } from "../api/inquiry.js";

const realFetch = globalThis.fetch;
let emails = [];
let providerStatus = 200;
let nextAddress = 1;

beforeEach(() => {
  emails = [];
  providerStatus = 200;
  process.env.RESEND_API_KEY = "test-key";
  process.env.INQUIRY_TO = "inbox@example.test";
  process.env.INQUIRY_FROM = "Website <site@example.test>";
  globalThis.fetch = async (url, init) => {
    emails.push({ url, body: JSON.parse(init.body) });
    return { ok: providerStatus < 400, status: providerStatus };
  };
});
after(() => { globalThis.fetch = realFetch; });

/** Calls the handler the way Vercel does. Each call gets its own address unless one is given. */
async function call(body, { method = "POST", address = `203.0.113.${nextAddress++}`, headers = {} } = {}) {
  const req = { method, body, headers: { "content-type": "application/json", "x-forwarded-for": address, ...headers } };
  const res = {
    statusCode: 200, headers: {}, payload: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(p) { this.payload = p; return this; },
  };
  await handler(req, res);
  return res;
}

const contact = (over = {}) => ({ kind: "contact", name: "Ana", contact: "ana@example.com", message: "Our phone rings out at night.", ...over });

test("only POST is allowed", async () => {
  const res = await call(null, { method: "GET" });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, "POST");
});

test("answers 503 and sends nothing until email is configured", async () => {
  delete process.env.RESEND_API_KEY;
  const res = await call(contact());
  assert.equal(res.statusCode, 503);
  assert.equal(emails.length, 0);
});

test("a reply channel is required on both forms", async () => {
  for (const kind of ["contact", "plan"]) {
    const res = await call(contact({ kind, contact: "" }));
    assert.equal(res.statusCode, 400, kind);
    assert.deepEqual(res.payload.fields, ["contact"], kind);
  }
  assert.equal(emails.length, 0);
});

test("the reply channel must be an email or a phone number", () => {
  for (const ok of ["ana@example.com", "(512) 555-0100", "+1 512 555 0100", "5125550100"]) assert.ok(isReplyChannel(ok), ok);
  for (const bad of ["tomorrow", "call me", "555-01", "ana@", "1234567890123456"]) assert.ok(!isReplyChannel(bad), bad);
  assert.deepEqual(validate(contact({ contact: "whenever" })).errors, ["contact"]);
});

test("the email carries the reply channel, and email contacts get reply_to", async () => {
  let res = await call(contact());
  assert.equal(res.statusCode, 200);
  assert.match(emails[0].body.text, /Reach them at: ana@example\.com/);
  assert.equal(emails[0].body.reply_to, "ana@example.com");

  res = await call(contact({ contact: "(512) 555-0100", message: "A different message" }));
  assert.equal(res.statusCode, 200);
  assert.match(emails[1].body.text, /Reach them at: \(512\) 555-0100/);
  assert.equal(emails[1].body.reply_to, undefined);
});

test("compose never drops the contact line", () => {
  const { text } = compose({ kind: "plan", name: "Ana", contact: "5125550100", business: "", time: "", message: "", plan: "Step 1" });
  assert.match(text, /Reach them at: 5125550100/);
});

test("oversized requests are refused before any work", async () => {
  const res = await call(contact({ message: "x".repeat(MAX_BODY_BYTES) }));
  assert.equal(res.statusCode, 413);
  const declared = await call(contact(), { headers: { "content-length": String(MAX_BODY_BYTES + 1) } });
  assert.equal(declared.statusCode, 413);
  assert.equal(emails.length, 0);
});

test("one address is limited to a few requests per window", async () => {
  const address = "198.51.100.7";
  const codes = [];
  for (let i = 0; i <= RATE.max; i++) codes.push((await call(contact({ message: `Message ${i}` }), { address })).statusCode);
  assert.deepEqual(codes, [...Array(RATE.max).fill(200), 429]);
  assert.equal(emails.length, RATE.max);
  assert.equal((await call(contact({ message: "Another address" }))).statusCode, 200);
});

test("the same inquiry sent twice is emailed once", async () => {
  const body = contact({ message: "Double-clicked send" });
  assert.equal((await call(body)).statusCode, 200);
  assert.equal((await call(body)).statusCode, 200);
  assert.equal(emails.length, 1);
});

test("a failed send can be retried", async () => {
  const body = contact({ message: "The provider is down" });
  providerStatus = 500;
  assert.equal((await call(body)).statusCode, 502);
  providerStatus = 200;
  assert.equal((await call(body)).statusCode, 200);
  assert.equal(emails.length, 2);
});

test("the honeypot answers as if sent and emails nothing", async () => {
  const res = await call(contact({ website: "spam.example" }));
  assert.equal(res.statusCode, 200);
  assert.equal(emails.length, 0);
});
