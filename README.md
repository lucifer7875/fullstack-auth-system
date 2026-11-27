# Full Stack Auth System

A full stack user authentication system: registration, login, JWT access tokens with rotating refresh tokens, logout, protected routes and a user profile page. Optional extras: password reset, role-based access, login rate limiting and email verification.

> **Status:** project setup is complete (tooling, configuration, base infrastructure). The authentication features are not built yet. Requirements and test cases are documented in `backend/` and `frontend/`.

## Tech stack

| Layer    | Technology                                                                             |
| -------- | -------------------------------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Zustand, React Hook Form + Zod, Tailwind CSS |
| Backend  | NestJS 12 (modular monolith), TypeScript, TypeORM, class-validator, Swagger            |
| Database | PostgreSQL 18                                                                          |
| Testing  | Jest (+ Supertest on the backend, React Testing Library on the frontend)               |

Versions, LTS and end-of-support dates: [backend/STACK.md](backend/STACK.md) and [frontend/STACK.md](frontend/STACK.md).

## Repository layout

```
.
├── backend/
│   ├── src/
│   │   ├── common/      # error codes, response envelope, exception filter, interceptor
│   │   ├── config/      # environment validation
│   │   ├── database/    # TypeORM connection, CLI data source, migrations/
│   │   └── modules/     # feature modules (health today; auth and users next)
│   ├── test/            # e2e tests
│   ├── requirement/     # one requirement doc per feature
│   └── test-cases/      # test case tickets (TC-BE-…)
└── frontend/
    ├── src/
    │   ├── app/         # routes (App Router)
    │   ├── lib/         # API client
    │   └── types/       # API response types
    ├── requirement/     # one requirement doc per feature
    └── test-cases/      # test case tickets (TC-FE-…)
```

## Getting started

**Prerequisites:** Node.js 24 or newer, PostgreSQL 18.

### 1. Database

```bash
createdb auth_db
createdb auth_db_test   # used by tests
```

### 2. Backend (http://localhost:4000)

```bash
cd backend
cp .env.example .env            # then edit DB_PASSWORD and set a real JWT_ACCESS_SECRET
npm install
npm run migration:run
npm run start:dev
```

- API base: `http://localhost:4000/api` · health: `/api/health`
- Swagger UI: `http://localhost:4000/api/docs` (disabled when `NODE_ENV=production`)

Generate a JWT secret (at least 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### 3. Frontend (http://localhost:3000)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The browser only talks to the Next.js origin; Next proxies `/api/*` to `BACKEND_URL`, so the backend's httpOnly cookies are first-party.

## Environment variables

Templates are committed as `*.example`; real `.env*` files are git-ignored.

| File                          | Purpose                                                                                       |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| `backend/.env.example`        | Port, CORS origin, database, JWT and cookie settings. Validated at startup; the app will not start with a missing or weak value. |
| `backend/.env.test.example`   | Loaded when `NODE_ENV=test`. `DB_NAME` must end in `_test`, otherwise the app refuses to start. Copy to `backend/.env.test`. |
| `frontend/.env.example`       | `BACKEND_URL`, the backend the Next.js server proxies `/api/*` to.                            |

## Scripts

Run inside `backend/` or `frontend/`.

| Command                        | What it does                                         |
| ------------------------------ | ---------------------------------------------------- |
| `npm run dev` / `start:dev`    | Dev server with reload (frontend / backend)          |
| `npm run build`                | Production build                                     |
| `npm run lint`                 | ESLint                                               |
| `npm run typecheck`            | TypeScript check                                     |
| `npm run format:check`         | Prettier check (`npm run format` to fix)             |
| `npm test`                     | Unit tests                                           |
| `npm run test:e2e`             | Backend end-to-end tests                             |
| `npm run migration:run`        | Backend: apply database migrations                   |
| `npm run migration:generate -- src/database/migrations/<Name>` | Backend: generate a migration from entity changes |

> **Run backend tests through the npm scripts.** NestJS 12 packages are ESM-only, so the scripts start Jest with `node --experimental-vm-modules`. Bare `npx jest` fails with "Must use import to load ES Module".

## Design decisions

- **NestJS modular monolith:** one deployable and one database, with strict module boundaries (modules talk to each other only through exported services). No microservice overhead.
- **Tokens in httpOnly cookies:** the access token (15 min) and refresh token (7 days) are never readable by browser JavaScript and never stored in localStorage.
- **Refresh tokens are stored hashed in the database** and rotated on every refresh, so they can be revoked and reuse can be detected.
- **Consistent API contract:** every response is `{ success, message, data }` or `{ success, error: { code, message, details? } }`, with stable error codes the frontend switches on.
- **Migrations own the schema:** TypeORM `synchronize` is off in every environment.
- **No auth library:** no NextAuth or Passport; the flow is implemented explicitly.

## Documentation

- Requirements: [backend/requirement](backend/requirement) · [frontend/requirement](frontend/requirement)
- Test cases: [backend/test-cases](backend/test-cases) · [frontend/test-cases](frontend/test-cases)
