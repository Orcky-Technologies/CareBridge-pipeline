# CareBridge

Medical travel coordination platform: connects patients with accredited hospitals and doctors abroad, with transparent pricing, a cost estimator, and a consultation request flow.

> **Demo status:** every hospital, doctor, price, testimonial and address is fictional dummy data in `src/data/dataset.js`.

## Features

| Area | What it does |
|---|---|
| Home | Hero search, live price comparison, top hospitals, treatments, process, testimonials |
| Hospitals | Directory with search, country / specialty filters, sorting, detail pages with indicative prices |
| Doctors | Directory with search and specialty filter, profiles with teleconsult fee |
| Treatments | Procedure pages with lowest price across partner hospitals and recovery info |
| Cost estimator | Treatment + flights + accommodation vs. typical US price, with a line-item breakdown |
| Request consultation | Validated form, honeypot spam trap, rate limiting, reference number on success |
| Content | How it works, About, FAQ, Contact, Privacy, Terms |
| Admin | Basic-auth protected list of incoming requests (disabled unless `ADMIN_PASSWORD` is set) |
| Ops | `/healthz`, `robots.txt`, structured request logs, graceful shutdown, compression |

Multi-page server-rendered application (Express + EJS). Each page is its own URL, works without JavaScript, and is indexable by search engines.

## Quick start

Requires Node.js 20 or newer.

```bash
cd carebridge
npm install
npm start            # http://localhost:3000
```

Open the admin area at `http://localhost:3000/admin` after setting a password:

```bash
ADMIN_PASSWORD='use-a-long-random-string' npm start
```

Other commands:

```bash
npm run dev          # restart on file changes
npm test             # 14 automated tests (routing, data, validation, auth, headers)
```

## Project structure

```
carebridge/
├── server.js                  # Process entry: listen, graceful shutdown
├── src/
│   ├── app.js                 # Express app: security headers, compression, rate limits, errors
│   ├── config.js              # Environment-driven configuration
│   ├── data/dataset.js        # DUMMY data: hospitals, doctors, procedures, countries, FAQs
│   ├── services/
│   │   ├── catalog.js         # Data-access layer (queries, pricing, estimates, inquiry store)
│   │   └── validate.js        # Input validation and spam detection for requests
│   ├── routes/web.js          # All page and form routes, admin auth
│   ├── middleware/logger.js   # Structured request logging (no query strings)
│   └── views/                 # EJS templates (partials/ for header, footer, cards)
├── public/
│   ├── css/app.css            # Design system: tokens, components, responsive rules
│   ├── js/app.js              # Progressive enhancement only
│   └── img/favicon.svg
├── test/app.test.js           # Integration tests (node:test)
├── .env.example
└── package.json
```

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `production` enables static caching and a startup warning |
| `ADMIN_PASSWORD` | _unset_ | Enables `/admin`. Admin stays disabled without it |
| `SUPPORT_EMAIL` | `hello@carebridge.example` | Shown in contact and legal pages |
| `TRUST_PROXY` | `0` | Set to `1` behind one reverse proxy so rate limits use the real client IP |

## Security built in

- **Helmet** sets a strict Content-Security-Policy, frame protection and other headers; `X-Powered-By` is removed.
- **Input handling:** all request fields are length-capped and stripped of control characters; filter values are checked against allowlists.
- **Rate limiting:** 300 requests per 15 minutes per client globally, and 10 form submissions per 15 minutes.
- **Spam:** a hidden honeypot field; flagged submissions get a fake success so bots don't learn to adapt.
- **Admin:** HTTP Basic auth with constant-time password comparison; disabled unless configured.
- **Privacy:** requests don't store IP addresses or user agents; logs omit query strings, which may contain personal data.
- **Errors:** users see friendly pages. Stack traces are logged server-side only.

## Going to production

The demo stores requests in memory and has no real accounts. Before handling real patients, these pieces need to be built:

**Data and infrastructure**
- Replace `src/data/dataset.js` and the in-memory store in `src/services/catalog.js` with a database (PostgreSQL is a good default). `catalog.js` is the only file pages read from, so this change stays contained.
- Add migrations, backups, and a staging environment.
- Run behind HTTPS (managed load balancer or reverse proxy), set `TRUST_PROXY`, and run several instances with a shared session/rate-limit store (Redis).

**Users and security**
- Patient accounts with email verification, password reset, and MFA. Role-based access for patients, hospital partners, coordinators and admins.
- Replace the Basic-auth admin with proper staff accounts and audit logs.
- Add CSRF protection on forms (a maintained CSRF library or a double-submit token). The demo does not have it yet, and it is the most important gap before launch.
- Encrypt medical file uploads at rest, with virus scanning and signed, expiring download links.

**Product**
- Medical record upload and secure messaging between patient, coordinator and doctor.
- Hospital partner portal to manage prices, availability and profiles.
- Payments with escrow (for example Stripe Connect or an equivalent), invoices and refunds.
- Transactional email and SMS (confirmations, quote delivery, reminders).
- Search backed by a real index, plus an accreditation verification workflow.
- Video consultations and 90-day follow-up scheduling.

**Compliance and operations**
- Legal review of privacy, terms, and medical-tourism facilitator rules for every corridor you launch in. Health-data rules differ (GDPR, HIPAA, India's DPDP Act, and others).
- Cookie consent if you use analytics.
- Error monitoring (Sentry or similar), uptime checks, and metrics.
- Accessibility audit against WCAG 2.1 AA and a penetration test before launch.
- Replace the placeholder address, support email and copy in the legal pages.

## Dummy data note

Prices come from a simple formula: US reference price × destination cost factor × hospital price tier, rounded to $50. Treat them as placeholders for layout and flow testing only.
