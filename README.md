# Neon Neighbor

Website for a small Austin agency that helps local service businesses get found and stop losing calls: websites, an AI phone line that says it's an AI, call tracking, and press.

**Stack:** vanilla JavaScript (ES modules) and hand-written CSS, with no framework and no build step. One serverless function. Hosted on Vercel.

## Structure

```
.
├── api/
│   └── inquiry.js       Backend: POST /api/inquiry emails form submissions to the agency inbox
├── test/
│   └── inquiry.test.js  Backend tests (Node's built-in runner, email provider mocked)
├── public/              Frontend: served as-is
│   ├── index.html       Document shell
│   ├── css/site.css     Design tokens, layout and components
│   ├── js/app.js        Hash router, page renderers and interactions
│   ├── js/data.js       All site content as plain data
│   ├── js/fx.js         Motion effects
│   ├── film/            The 3D film at /film/: film.js drives the scene in world.js (three.js) by scroll
│   └── img/             WebP photos at 800 and 1600 px, plus phone screenshots
├── vercel.json          Output directory and response headers
└── .env.example         Settings the backend reads
```

## How it works

- **Content is data.** Pages render from `data.js`, so copy changes never touch layout code. On load, `app.js` checks the data for broken references between records and lists any problems in a console warning and on `window.__dataProblems`.
- **Hash routing.** URLs like `/#/services/websites` work on any static host with no rewrite rules. Each page returns `{ title, html, mount }`. `mount` wires up events and returns a cleanup function, so leaving a page removes its listeners and timers.
- **Motion respects the visitor.** Effects stop under `prefers-reduced-motion`, and the site has its own motion toggle.
- **Honest by design.** Every demo is labelled: interactive example, staged sample, rule-based or working demo. AI labels follow the real state: this build has no live AI, so AI tools say "Rules demo" and the chat says its answers are set ones. The sample call plays in the browser's own speech voices, or says it's text only. Client work shows its real status: Live, Built, In progress or Concept. A form never says it sent something it didn't.

## Run locally

```bash
npx serve public     # front end only
vercel dev           # front end and /api/inquiry
npm test             # backend tests, no network
```

## Deploy

1. Import the repository in Vercel. There is no build step; `vercel.json` serves `public/`.
2. To switch the forms on, add `RESEND_API_KEY`, `INQUIRY_TO` and `INQUIRY_FROM` under Project Settings, Environment Variables. `INQUIRY_FROM` must use a domain verified in [Resend](https://resend.com). Without them, `/api/inquiry` answers `503` and the forms tell the visitor that nothing was sent.

## API

`POST /api/inquiry` with a JSON body:

```json
{ "kind": "plan", "name": "Ana", "contact": "ana@example.com", "time": "Mornings", "message": "", "plan": "..." }
```

| Status | Meaning |
| --- | --- |
| 200 | Sent, or the same inquiry was already sent a moment ago |
| 400 | Missing, too-long or unusable fields, listed in `fields` |
| 413 | Body over 16 KB |
| 415 | Body is not JSON |
| 429 | More than 5 requests from one address in 10 minutes |
| 502 | The email provider failed (safe to retry) |
| 503 | Email is not configured |

Both kinds need `name` and `contact`, and `contact` must be an email address or a phone number (7 to 15 digits), so every inquiry can be answered. `contact` also needs `message`. Fields are length-capped and stripped of control characters, and a hidden honeypot field catches simple bots. The email carries the reply channel, and an email address becomes `reply_to`.

The rate limit and the repeat check live in the function's memory, keyed by hashes. They stop double-clicks and casual abuse; they are not a global quota, because Vercel may run several instances. Put a firewall rule in front of the endpoint if it ever needs a hard limit. Nothing is stored, and no visitor details are logged.
