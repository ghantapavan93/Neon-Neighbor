# Neon Neighbor

Website for a small Austin agency that helps local service businesses get found and stop losing calls: websites, an AI phone line that says it's an AI, call tracking, and press.

**Stack:** vanilla JavaScript (ES modules) and hand-written CSS, with no framework and no build step. One serverless function. Hosted on Vercel.

## Structure

```
.
├── api/
│   └── inquiry.js       Backend: POST /api/inquiry emails form submissions to the agency inbox
├── public/              Frontend: served as-is
│   ├── index.html       Document shell
│   ├── css/site.css     Design tokens, layout and components
│   ├── js/app.js        Hash router, page renderers and interactions
│   ├── js/data.js       All site content as plain data
│   ├── js/fx.js         Motion effects
│   └── img/             WebP photos at 800 and 1600 px, plus phone screenshots
├── vercel.json          Output directory and response headers
└── .env.example         Settings the backend reads
```

## How it works

- **Content is data.** Pages render from `data.js`, so copy changes never touch layout code. On load, `app.js` checks the data for broken references between records and lists any problems in a console warning and on `window.__dataProblems`.
- **Hash routing.** URLs like `/#/services/websites` work on any static host with no rewrite rules. Each page returns `{ title, html, mount }`. `mount` wires up events and returns a cleanup function, so leaving a page removes its listeners and timers.
- **Motion respects the visitor.** Effects stop under `prefers-reduced-motion`, and the site has its own motion toggle.
- **Honest by design.** Every demo is labelled: interactive example, staged sample, rule-based or working demo. AI features say they're AI. In this build the chat uses set answers and says so. Client work is marked "Pending client approval" until the client signs off. A form never says it sent something it didn't.

## Run locally

```bash
npx serve public     # front end only
vercel dev           # front end and /api/inquiry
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
| 200 | Sent |
| 400 | Missing or too-long fields, listed in `fields` |
| 415 | Body is not JSON |
| 502 | The email provider failed |
| 503 | Email is not configured |

`kind` is `plan` (needs `name` and `contact`) or `contact` (needs `name` and `message`). Fields are length-capped and stripped of control characters, and a hidden honeypot field catches simple bots. Nothing is stored, and no visitor details are logged.
