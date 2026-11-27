# Code Quality & Project Setup (Backend)

**Priority:** Mandatory
**PDF reference:** Code Quality & Project Setup; Evaluation → Code Quality (25%), README & Setup (5%), Security ("no secrets committed")

---

## 1. Language & linting
- **TypeScript** (strict mode) — NestJS standard.
- **ESLint** flat config (`eslint.config.mjs`) with `typescript-eslint` (recommended-type-checked) + `eslint-config-prettier`; no `any` without justification.
- **Prettier** for formatting.
- Scripts: `npm run lint`, `npm run format`, `npm run build` (type-check + compile).
- Lint and build must pass with **zero errors** before submission.

## 2. Environment variables
`.env` is git-ignored; **`.env.example`** is committed with every variable and safe placeholder values. Validated at startup by `ConfigModule` (`validate` with class-validator or Zod) — the app refuses to start with missing / weak secrets.

| Variable | Example | Purpose |
|---|---|---|
| `NODE_ENV` | development | |
| `PORT` | 4000 | API port |
| `CLIENT_ORIGIN` | http://localhost:3000 | CORS allow-list (Next.js app) |
| `DB_HOST` / `DB_PORT` | localhost / 5432 | PostgreSQL |
| `DB_NAME` | auth_db | `auth_db_test` in `.env.test` (must end in `_test`) |
| `DB_USER` / `DB_PASSWORD` | postgres / change_me | |
| `JWT_ACCESS_SECRET` | change_me_min_32_chars | access token signing |
| `JWT_ACCESS_EXPIRES_IN` | 15m | |
| `REFRESH_TOKEN_EXPIRES_DAYS` | 7 | |
| `BCRYPT_ROUNDS` | 12 | |
| `COOKIE_SECURE` | false (true in prod) | |
| `APP_URL` | http://localhost:3000 | links in mocked emails (bonus) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | — | bonus admin seed |

## 3. Repository hygiene
- `.gitignore`: `node_modules`, `dist`, `.env*` (except `*.example`), `coverage`.
- No dead code (remove Nest CLI's sample `AppController`/`AppService`), no commented-out code, no `console.log` (use Nest `Logger`).
- Meaningful names; DRY via `common/` (filters, interceptors, decorators) and `CookieService`.

## 4. README (backend section of the root README)
Must let a reviewer run the project **in under 10 minutes**:
1. Prerequisites: Node.js 24 LTS or newer (26 LTS recommended), PostgreSQL 18 (`engines` in `package.json`).
2. `cp .env.example .env` and what to fill in.
3. `createdb auth_db && createdb auth_db_test`.
4. `npm install` → `npm run migration:run` → optional `npm run seed` → `npm run start:dev`.
5. `npm test`, `npm run test:e2e`, `npm run lint`.
6. Swagger URL: http://localhost:4000/api/docs.
7. **Decisions & trade-offs:** NestJS modular monolith (vs microservices / FastAPI), TypeORM (vs Prisma), global guard + `@Public()`, httpOnly cookies, opaque hashed refresh tokens with rotation + reuse detection, Next.js `/api` rewrite for first-party cookies.

## 5. Not in scope
- **Docker / Docker Compose** — explicitly not used (project decision).
- CI pipeline (nice to have).

## 6. Acceptance criteria
- [ ] `npm run lint` and `npm run build` → 0 errors.
- [ ] No real secret in git; `.env.example` present.
- [ ] Fresh clone → running API by following the README only.
