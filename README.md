# DadaCare

DadaCare is an AI-powered reproductive health companion and emotional sisterhood platform for Kenyan women living with chronic reproductive conditions: endometriosis, PCOS, fibroids, and adenomyosis.

The product helps a woman log how her body feels, understand medical language in plain English or Kiswahili, share a clinical summary with a doctor, and find sisters and care nearby. It never diagnoses, never prescribes, and never replaces urgent care.

## Features by pillar

- **Sema na Mwili:** voice or text check-in. Pain, symptoms, emotions, and relief are extracted into a structured body log and shown as a comforting card.
- **Kuelewa:** a calm ask bar that explains medical terms and symptoms in the language she used, with comfort measures and questions to take to a gynecologist.
- **Body Timeline and Doctor Share Pass:** 30 and 90 day pain charts, a chronological feed, and an expiring tokenized clinical summary a doctor can open without logging in.
- **Dada Circle:** anonymous, moderated circles. **Siku Ngumu** is a flare signal when pain is 8 or higher. Sisters can send short words of strength.
- **Twende Pamoja:** clinic companion requests with lobby-only meetups, verified companions, and a one-tap share of meetup details to a trusted contact.
- **Kenya Care Directory:** filterable list of clinics, specialists, and advocacy groups, including SHA acceptance.

Sign-up sends you to the dashboard. Check-ins, Kuelewa, share passes, Twende Pamoja, the care directory, and Dada Circle talk to the API. Dada Circle is WhatsApp-style group chat over HTTP live text (long-polling), which works on Vercel.

## Tech stack

- **Containers:** Docker and Docker Compose
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Validation:** Zod
- **Auth:** Clerk (`@clerk/nextjs` and `@clerk/express`)
- **Live text:** HTTP long-polling (`GET /circle/live`) for Dada Circle messages and notifications
- **AI:** Anthropic, server side only, with a local glossary fallback
- **Voice:** Web Speech API in the browser (en-KE and sw-KE), with a text fallback
- **Testing:** Vitest and Supertest (API), React Testing Library (web)
- **Tooling:** ESLint, Prettier, npm workspaces

## Architecture

```
Browser  →  apps/web   (Next.js on port 3000)
Browser  →  apps/api   (Express on port 4000) via NEXT_PUBLIC_API_URL or same-origin /api
apps/api →  PostgreSQL (service db)
apps/api →  Anthropic  (check-in extraction, Kuelewa, summaries, moderation)
apps/web →  Clerk      (sign in, sign up, session)
apps/api →  Clerk      (session verification and webhooks)
```

Health data is stored in PostgreSQL, scoped to the local `User` row linked by Clerk `clerk_id`. Passwords and sessions are never stored by DadaCare. Share Pass pages are public by token, with server-side expiry and revoke.

## Folder structure

```
apps/api                 Express API
apps/api/prisma          Schema and migrations
apps/api/src/config      Typed env loader
apps/api/src/routes      Route tables
apps/api/src/controllers Request handlers
apps/api/src/services    Business logic
apps/api/src/middleware  Errors, validation, 404
apps/api/src/lib         Logger, Prisma client, HTTP errors
apps/web                 Next.js web app
docker-compose.yml
.env.example
```

## Prerequisites

- Docker and Docker Compose
- Node.js 20 or newer and npm 10+ if you run apps on the host
- Accounts and keys for Clerk and Anthropic when those features are wired in

## Quick start (Docker)

```bash
cp .env.example .env
docker compose up --build
```

- Web: http://localhost:3000
- API health: http://localhost:4000/health (`{"status":"ok"}`)
- Postgres: localhost:5433 (user `dadacare`, database `dadacare`; mapped away from 5432 so it does not clash with a local Postgres)

The API container waits until Postgres is healthy. Source is bind-mounted so API and web hot-reload. After adding npm packages, rebuild the images (`docker compose up --build`) so containers pick up the lockfile.

Copy app-level examples if you run services on the host instead of Docker:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

When the API runs on the host, point `DATABASE_URL` at `localhost` instead of `db`.

## Environment variables

| Variable                            | Where        | Purpose                                     |
| ----------------------------------- | ------------ | ------------------------------------------- |
| `POSTGRES_USER`                     | Compose / db | Postgres user (default `dadacare`)          |
| `POSTGRES_PASSWORD`                 | Compose / db | Postgres password                           |
| `POSTGRES_DB`                       | Compose / db | Database name                               |
| `POSTGRES_PORT`                     | Compose      | Host port mapped to Postgres (default 5433) |
| `DATABASE_URL`                      | API          | Prisma / Postgres connection string         |
| `NODE_ENV`                          | API, web     | `development`, `test`, or `production`      |
| `LOG_LEVEL`                         | API          | Pino log level (default `info`)             |
| `PORT`                              | API          | API listen port (default 4000)              |
| `API_PORT`                          | Compose      | Host port mapped to the API                 |
| `WEB_ORIGIN`                        | API          | Allowed CORS origin (web app)               |
| `NEXT_PUBLIC_API_URL`               | Web          | Browser URL for the API                     |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Web          | Clerk publishable key                       |
| `CLERK_PUBLISHABLE_KEY`             | API          | Clerk publishable key                       |
| `CLERK_SECRET_KEY`                  | API          | Clerk secret key                            |
| `CLERK_WEBHOOK_SECRET`              | API          | Clerk webhook signing secret                |
| `ANTHROPIC_API_KEY`                 | API          | Anthropic API key (server only)             |
| `ANTHROPIC_MODEL`                   | API          | Model name for generation                   |
| `ANTHROPIC_FAST_MODEL`              | API          | Optional faster model for moderation        |

Never commit `.env` files. `.env.example` files are safe to commit. Do not set `API_URL` yourself on Vercel; the `web` service binding injects it for server-side calls to `api`.

## Deploy on Vercel

This repo is one Vercel project with two services (`web` and `api`). Public traffic is `/` → Next.js and `/api/*` → Express. The Clerk webhook URL is `https://<your-domain>/api/webhooks/clerk`.

Set these on the Vercel project (shared, or scoped to the matching service):

- `web`: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (leave `NEXT_PUBLIC_API_URL` unset so the browser uses `/api`)
- `api`: `DATABASE_URL`, `WEB_ORIGIN` (your production site URL), `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `ANTHROPIC_VERSION`

Run `npx prisma migrate deploy` against the hosted Postgres database before first traffic.

## Migrations and seed

Run Prisma from the API container so it uses the Compose `DATABASE_URL` (host `db`):

```bash
docker compose exec api npm run prisma:migrate -w @dadacare/api
docker compose exec api npm run prisma:generate -w @dadacare/api
docker compose exec api npx prisma db seed
```

Non-interactive deploy (CI and production):

```bash
docker compose exec api npm run prisma:migrate:deploy -w @dadacare/api
```

On the host, point `DATABASE_URL` at `localhost:5433` and run `npm run prisma:migrate`.

Tables: `users` (unique `clerk_id`, no credentials), `body_logs`, `shared_reports` (token, expiry, `revoked_at`), `circle_posts`, `circle_replies`, `companion_requests`, and `care_resources`. Foreign keys, `created_at`, `city`, and `share_token` are indexed. Deleting a Clerk-linked user cascades to their health and community rows.

## Tests

```bash
npm test
docker compose exec api npm test
docker compose exec web npm test
```

Lint and typecheck:

```bash
npm run lint
npm run typecheck
npm run format:check
```

## API routes

| Method | Path      | Auth   | Notes                                  |
| ------ | --------- | ------ | -------------------------------------- |
| GET    | `/health` | Public | Liveness. Returns `{ "status": "ok" }` |

The API loads env with Zod and exits on missing required values (`DATABASE_URL`, `WEB_ORIGIN`). Helmet, CORS (locked to `WEB_ORIGIN`), cookie parsing, JSON bodies, pino request logs (bodies and auth headers redacted), and a general rate limit are applied to every request. Clerk and Anthropic keys are optional until those features are wired.

Protected routes for body logs, Kuelewa, share passes, circles, companions, the care directory, and dashboard summary will be added in later tasks.

## Color and design

Single white theme. No dark mode, no theme toggle, no gradients, no glassmorphism. Colors live as CSS variables and Tailwind tokens. Components must not hardcode hex values.

| Token             | Hex       | Use                          |
| ----------------- | --------- | ---------------------------- |
| `--background`    | `#FFFFFF` | Page background              |
| `--surface`       | `#FFFFFF` | Cards and inputs, 1px border |
| `--surface-soft`  | `#FAF8F5` | Quiet panels                 |
| `--surface-tint`  | `#F6EDE6` | Selected states              |
| `--text`          | `#1E293B` | Body and headings            |
| `--text-muted`    | `#5B6678` | Secondary text               |
| `--border`        | `#E8E0D8` | Borders                      |
| `--primary`       | `#9F1239` | One main action per view     |
| `--primary-hover` | `#881337` | Primary hover                |
| `--on-primary`    | `#FFFFFF` | Text on primary              |
| `--accent`        | `#E9A23B` | Encouragement, flare moments |
| `--hope`          | `#4F8A6B` | Success and sisterhood       |
| `--calm`          | `#4A7C9B` | Information, Kuelewa         |
| `--danger`        | `#B42318` | Real warnings only           |

Navy is for text, never large backgrounds. Pain charts use a blush-to-terracotta scale, paired with text. Corners are 12 to 16px. Copy is warm and gentle.

## Safety and privacy

- AI output is non-diagnostic. System prompts forbid diagnosing, prescribing, or dosages. A short "not medical advice" note appears with insights.
- Red-flag language (fainting, very heavy bleeding, possible pregnancy with severe pain, fever with severe pain) must tell her to seek urgent care.
- The model replies in the language she used: English, Kiswahili, or Sheng-flavoured Kiswahili.
- Circle posts are moderated before publish. Miracle cures, scams, harassment, and personal contact details are held.
- Twende Pamoja meetups are public hospital lobby or waiting areas only. Verified users may offer to accompany. Real names and phone numbers stay out of the circle.
- Transcripts and AI responses are not written to application logs. AI and auth routes are rate limited. Helmet and CORS are locked to the web origin.
- Share Pass tokens are long, random, expiring, and revocable. The public page does not expose identity beyond what she chooses to include.

## Deployment

Local development is Docker Compose. Production images, a production Compose file, and CI land in a later hardening task. Plan to run migrations on deploy, keep secrets in the host environment, and never expose Postgres publicly.

## Known limitations

- Clerk, Prisma, Anthropic, and product routes are not wired yet.
- The home page is a placeholder.
- Seed data (including the Amina journey) is not available until the seed task.
- Voice check-in, share pass print view, and community features are upcoming.
- Whisper / uploaded-audio fallback is out of scope; the Web Speech API plus a text fallback is the current path.
