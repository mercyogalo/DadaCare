# @dadacare/api

Express API for DadaCare. In development this service hot-reloads with `tsx watch`.

## Scripts

| Script              | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Start the API with hot reload on port 4000 |
| `npm run build`     | Compile TypeScript to `dist/`              |
| `npm start`         | Run the compiled server                    |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | `tsc --noEmit`                             |
| `npm test`          | Vitest                                     |

## Docker

From the repo root:

```bash
docker compose up api db
docker compose exec api npm run lint
```

Migrations and generate (from repo root):

```bash
docker compose exec api npm run prisma:migrate -w @dadacare/api
docker compose exec api npm run prisma:generate -w @dadacare/api
docker compose exec api npx prisma db seed
```

## Layout

`config`, `routes`, `controllers`, `services`, `middleware`, `lib`, `prisma`.

## Routes

| Method | Path      | Auth   |
| ------ | --------- | ------ |
| GET    | `/health` | Public |
