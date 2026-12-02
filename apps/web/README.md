# @dadacare/web

Next.js App Router frontend for DadaCare.

## Scripts

| Script              | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Next.js dev server on port 3000 |
| `npm run build`     | Production build                |
| `npm start`         | Serve the production build      |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | `tsc --noEmit`                  |
| `npm test`          | Vitest                          |

## Docker

From the repo root:

```bash
docker compose up web
```

Open http://localhost:3000.

## Routes

| Path                   | Page                         |
| ---------------------- | ---------------------------- |
| `/`                    | Marketing landing            |
| `/sign-in`, `/sign-up` | Clerk auth, then onboarding  |
| `/onboarding`          | Handle, city, condition tags |
| `/dashboard`           | Home after sign-in           |
| `/check-in`            | Voice or text check-in       |
| `/check-in/result`     | Saved check-in card          |
| `/kuelewa`             | Plain-language ask bar       |
| `/timeline`            | Pain chart and body log      |
| `/share`               | Create Doctor Share Pass     |
| `/share/[token]`       | Public clinical summary      |
| `/circle`              | Dada Circle                  |
| `/companion`           | Twende Pamoja                |
| `/directory`           | Kenya Care Directory         |
| `/settings`            | Handle and privacy           |
