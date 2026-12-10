# TOPAIMA Technology Group: Website

The company website for **TOPAIMA Technology Group** ([topaima.co.za](https://topaima.co.za)).
_Built on Vision. Driven by Innovation._

## Stack

- **Next.js 16.5** (App Router, Turbopack, Cache Components, Partial Prefetching, typed routes)
- **React 19.3** with Server Components and Server Actions
- **Tailwind CSS 4.3**, themed entirely from the TOPAIMA brand tokens
- **TypeScript 6.0** (the newest version `typescript-eslint` / `eslint-config-next` support)
- **Motion 15** animation · **Lenis** smooth scroll · **three.js + React Three Fiber** (3D hero, bloom)
- **PostgreSQL** (`pg`) with plain-SQL migrations · REST API via Route Handlers
- **Jest 30** + **PGlite** (real Postgres in WebAssembly) for tests
- **Zod 4** validation · **Resend** email delivery · **Lucide** + **Simple Icons**
- **pnpm 12**, ESLint 10, Prettier (+ Tailwind class sorting)

## Getting started

```bash
pnpm install
cp .env.example .env         # add your RESEND_API_KEY (never commit .env)
pnpm dev                     # http://localhost:3000
```

| Script             | What it does                                                           |
| ------------------ | ---------------------------------------------------------------------- |
| `pnpm dev`         | Development server                                                     |
| `pnpm build`       | Brand check + production build                                         |
| `pnpm start`       | Serve the production build                                             |
| `pnpm check`       | Brand check, lint, typecheck and formatting check (run before pushing) |
| `pnpm check:brand` | Verifies colours are centralised and `brand.ts` matches the CSS tokens |
| `pnpm lint`        | ESLint                                                                 |
| `pnpm typecheck`   | Generates route types and runs `tsc`                                   |
| `pnpm format`      | Prettier                                                               |

## Project structure

```
assets/brand/topaima-logo-master.png   Master logo: the brand reference, never edit
public/brand/                          Logo crops used on the site
scripts/check-brand.mjs                Brand colour guard
src/
  styles/brand-tokens.css              ★ Brand colour source of truth (CSS variables)
  app/
    globals.css                        Tailwind theme mapped to brand tokens
    layout.tsx                         Root layout, fonts, site-wide metadata
    page.tsx                           Home
    about/ services/ products/ technology/ contact/
    contact/actions.ts                 Contact form Server Action
    sitemap.ts robots.ts manifest.ts   SEO
    icon.png apple-icon.png favicon.ico opengraph-image.png
  config/                              ★ All content & settings live here
    brand.ts                           Brand values for TS (theme-color, emails…)
    site.ts                            Company info + contact details
    navigation.ts                      Navbar / footer links
    services.ts                        The three core services
    products.ts                        TOPAIMA's SaaS products
    technology.ts                      Technology stack
    contact-form.ts                    Form options, budget ranges, spam settings
  components/
    brand/  layout/  sections/  cards/  contact/  ui/
    effects/                           Matrix rain, spotlight cards, cursor glow
    motion/                            Reveal, scramble text, scroll words, smooth scroll
    three/                             3D hero chip scene (lazy-loaded, WebGL fallback)
  lib/
    contact/                           Schema, rate limiting, email delivery
    metadata.ts                        Per-page SEO helper
```

Content, configuration and presentation are separate: most changes are a config edit.

## Common tasks

### Add a product

Append an entry to `products` in `src/config/products.ts` (an example is documented in the file) and
put screenshots in `public/products/`. Status is one of `available`, `coming-soon`, `in-development`.
The products page switches from its empty state to product cards automatically.

### Add or edit a service

Edit `src/config/services.ts`. The home page cards, services page, footer links and contact form
dropdown all update automatically.

### Update contact details

Edit `contact` in `src/config/site.ts`. Anything set to `null` (phone, address) is hidden everywhere.

### Add a technology

Add it to the right category in `src/config/technology.ts`. Use a Simple Icons brand icon or a Lucide
icon. Only list technologies TOPAIMA genuinely works with.

### Add a page

1. Create `src/app/<name>/page.tsx`.
2. Export `metadata = pageMetadata({ title, description, path })` from `@/lib/metadata`.
3. Start with `<PageHeader />`, build sections with `Container`, `SectionHeading`, cards and
   `CallToAction`, and use only brand utilities (see `BRAND_GUIDELINES.md`).
4. Add it to `mainNavigation` in `src/config/navigation.ts` (the sitemap follows automatically).

### Change brand colours

See **`BRAND_GUIDELINES.md` → "Changing a brand colour safely"**. In short: change
`src/styles/brand-tokens.css`, mirror the value in `src/config/brand.ts`, run `pnpm check`.

### Replace or update logo assets

Keep the original in `assets/brand/`. Web crops live in `public/brand/`; if their dimensions change,
update `brand.assets` in `src/config/brand.ts`.

## Backend

```
db/migrations/*.sql          PostgreSQL schema (plain SQL, applied in order)
scripts/db-migrate.mts       Migration runner CLI (pnpm db:migrate)
src/lib/db/                  pg pool, migration runner, Db interface
src/lib/enquiries/           repository (all SQL queries), service (business rules), types
src/lib/api/                 auth, request parsing, JSON envelopes, query/body schemas
src/app/api/**/route.ts      REST endpoints
src/app/contact/actions.ts   Server Action used by the website form
tests/                       Jest: unit/, db/ (real SQL on PGlite), api/ (route handlers)
compose.yaml                 Local PostgreSQL 19
```

### Database (PostgreSQL)

```bash
docker compose up -d          # local Postgres 19 on :5432 (or use any hosted Postgres)
cp .env.example .env          # set DATABASE_URL
pnpm db:migrate               # applies pending db/migrations/*.sql; safe to re-run
```

| Table               | Purpose                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `enquiries`         | Every enquiry, its status (`new` / `in_progress` / `closed`), source and email delivery flag |
| `rate_limit_hits`   | Sliding-window rate limit shared by all server instances                                     |
| `schema_migrations` | Which migration files have been applied                                                      |

CHECK constraints mirror the Zod validation, so bad data is rejected even outside the app. Visitor
IPs are stored only as salted SHA-256 hashes (POPIA). All queries are parameterised.

To change the schema, add a new numbered file such as `db/migrations/0003_add_x.sql`. Never edit an
applied one.

### How an enquiry is handled

The website form and `POST /api/enquiries` share one service (`src/lib/enquiries/service.ts`):

1. **Honeypot**: bots get a fake success and nothing is stored.
2. **Time trap**: website submissions faster than 3 seconds are rejected.
3. **Rate limit**: 5 per IP per 10 minutes (Postgres-backed; in-memory fallback without a database).
4. **Validation**: the same Zod schema the browser uses.
5. **Store** in Postgres, then **email** via Resend.

It reports success if the enquiry was stored **or** emailed, and never when it went nowhere.
`emailDelivered: false` marks enquiries the email step missed.

### REST API

All responses are JSON: `{ "data": …, "meta"?: … }` on success and
`{ "error": { "code", "message", "fields"? } }` on failure. Responses are never cached.

| Method   | Path                 | Auth  | Description                                                                |
| -------- | -------------------- | ----- | -------------------------------------------------------------------------- |
| `GET`    | `/api/health`        | –     | Liveness and database status (`up` / `down` / `not_configured`)            |
| `POST`   | `/api/enquiries`     | –     | Submit an enquiry → `201 { id, received }`                                 |
| `GET`    | `/api/enquiries`     | Admin | List, newest first. `?status=new&page=1&pageSize=20` (max 100) plus counts |
| `GET`    | `/api/enquiries/:id` | Admin | One enquiry                                                                |
| `PATCH`  | `/api/enquiries/:id` | Admin | `{ "status": "in_progress" }`                                              |
| `DELETE` | `/api/enquiries/:id` | Admin | Permanently delete (e.g. a POPIA erasure request) → `204`                  |

Admin endpoints need `Authorization: Bearer $ADMIN_API_TOKEN` (at least 32 characters; they're
disabled with a `503` until it's set). Status codes: `400` validation, `401` auth, `404` not found,
`429` rate limited (with `Retry-After`), `503` not configured or database unavailable.

```bash
curl -X POST https://topaima.co.za/api/enquiries -H 'content-type: application/json' \
  -d '{"name":"Jane Doe","email":"jane@example.com","service":"AI Integration","message":"We would like an assistant for our support team."}'

curl https://topaima.co.za/api/enquiries?status=new -H "authorization: Bearer $ADMIN_API_TOKEN"
```

### Environment variables

| Variable             | Required    | Notes                                                                                          |
| -------------------- | ----------- | ---------------------------------------------------------------------------------------------- |
| `DATABASE_URL`       | Recommended | PostgreSQL connection string. Without it, enquiries are only emailed and admin APIs return 503 |
| `ADMIN_API_TOKEN`    | For admin   | `openssl rand -hex 32`                                                                         |
| `IP_HASH_SALT`       | Recommended | Long random string for hashing IPs                                                             |
| `RESEND_API_KEY`     | Recommended | From resend.com. Without it, enquiries are stored only                                         |
| `CONTACT_TO_EMAIL`   | No          | Defaults to `contact.enquiryInbox` in `site.ts`                                                |
| `CONTACT_FROM_EMAIL` | No          | Verify `topaima.co.za` in Resend (SPF/DKIM DNS records)                                        |
| `DATABASE_POOL_MAX`  | No          | Connections per server instance (default 10)                                                   |

### Tests (Jest)

```bash
pnpm test               # all suites
pnpm test:watch
pnpm test:coverage      # enforces ≥90% lines/functions, ≥80% branches
```

- `tests/unit`: validation schemas, enquiry service rules (spam, rate limit, store/email outcomes),
  auth, response and request helpers.
- `tests/db`: migrations, every repository SQL query, CHECK constraints, SQL injection safety and
  the Postgres rate limiter. These run against **PGlite**, which is real PostgreSQL compiled to
  WebAssembly, so no database server or Docker is needed.
- `tests/api`: the route handlers end to end (status codes, auth, pagination, filtering, errors)
  on a migrated PGlite database. Only the email sender is mocked.

`pnpm check` runs the tests too.

## Deployment

Any Node.js ≥ 20.9 host that runs `next start`, or Vercel. Set the environment variables above in the
host's dashboard. All pages are prerendered static; the contact action runs on the server.
