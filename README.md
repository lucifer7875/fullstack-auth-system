# Full Stack Auth System

A full stack user authentication system: registration, login, JWT access tokens with rotating refresh tokens, logout, protected routes and a user profile page. Optional extras: password reset, role-based access, login rate limiting and email verification.

> **Status:** feature complete and verified end to end (66 backend e2e tests, 98 backend unit tests, 99 frontend tests, plus manual browser checks). The mandatory features and all four optional extras are implemented in both apps, with unit tests, feature docs and a README for each app. Backend e2e tests need a PostgreSQL test database (see [backend/README.md](backend/README.md)).

## Features

- **Mandatory:** registration (bcrypt), login, access token (15 min) + rotating refresh token (7 days) in httpOnly cookies, transparent token refresh, logout that revokes the refresh token, protected pages (dashboard, profile), user profile.
- **Optional:** password reset and email verification (real SMTP), roles with an admin-only user list, login rate limiting.
- **Quality:** consistent API envelope with stable error codes, Swagger UI, global auth guard (secure by default), strict TypeScript, ESLint/Prettier, commit hooks.

## Tech stack

| Layer    | Technology                                                                                  |
| -------- | ------------------------------------------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Zustand, React Hook Form + Zod, Tailwind CSS |
| Backend  | NestJS 12 (modular monolith), TypeScript, TypeORM, class-validator, Swagger                 |
| Database | PostgreSQL 18                                                                               |
| Testing  | Jest (+ Supertest on the backend, React Testing Library on the frontend)                    |

Versions, LTS and end-of-support dates: [backend/STACK.md](backend/STACK.md) and [frontend/STACK.md](frontend/STACK.md).

## Repository layout

```
.
├── backend/
│   ├── src/
│   │   ├── common/      # error codes, decorators, response envelope, exception filter
│   │   ├── config/      # environment validation
│   │   ├── database/    # TypeORM connection, migrations/, seeds/
│   │   └── modules/     # auth, users, mail, health
│   ├── test/            # e2e tests
│   ├── docs/            # feature docs (index: docs/README.md)
│   ├── requirement/     # one requirement doc per feature
│   └── test-cases/      # test case tickets (TC-BE-…)
└── frontend/
    ├── src/
    │   ├── app/         # routes (App Router): (public)/, (protected)/
    │   ├── features/    # auth and users UI + API calls
    │   ├── lib/         # API client with token refresh, error messages
    │   ├── store/       # Zustand auth store
    │   └── proxy.ts     # route protection
    ├── docs/            # feature docs (index: docs/README.md)
    ├── requirement/     # one requirement doc per feature
    └── test-cases/      # test case tickets (TC-FE-…)
```

## Getting started

**Prerequisites:** Node.js 24 or newer, PostgreSQL 13 or newer (18 recommended), and an SMTP server for the password-reset and verification emails (a local catcher such as Mailpit on port 1025 is enough for development).

### 1. Database

```bash
createdb auth_db
createdb auth_db_test   # used by tests
```

### 2. Backend (http://localhost:4000)

```bash
cd backend
cp .env.example .env            # then edit DB_*, JWT_ACCESS_SECRET and SMTP_* (see below)
npm install
npm run migration:run
npm run seed                    # optional: creates an admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
npm run dev
```

- API base: `http://localhost:4000/api` · health: `/api/health`
- Swagger UI: `http://localhost:4000/api/docs` (disabled when `NODE_ENV=production`)

Generate a JWT secret (at least 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Open `backend/.env` and set at least `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (quote values containing `#` or `$`), `JWT_ACCESS_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `MAIL_FROM`. The full variable list is in [backend/README.md](backend/README.md). If your SMTP server's TLS certificate does not match its host or IP (typical for an internal relay), also set `SMTP_TLS_REJECT_UNAUTHORIZED=false`; keep it `true` everywhere else.

### 3. Frontend (http://localhost:3000)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The browser only talks to the Next.js origin; Next proxies `/api/*` to `BACKEND_URL`, so the backend's httpOnly cookies are first-party. Start the backend first.

### 4. Try it

1. Open http://localhost:3000 and register; a verification email is sent over SMTP.
2. Log in, open the profile page, then log out.
3. Optional: run `npm run seed` in `backend/`, log in as the seeded admin and open `/admin/users`.

## Environment variables

Templates are committed as `*.example`; real `.env*` files are git-ignored.

| File                        | Purpose                                                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backend/.env.example`      | Port, CORS origin, database (`DB_TYPE`, `DB_*`), JWT and cookie settings, SMTP (`SMTP_*`, `MAIL_FROM`), rate limiting. Validated at startup; the app will not start with a missing or weak value. |
| `backend/.env.test.example` | Loaded when `NODE_ENV=test`. `DB_NAME` must end in `_test`, otherwise the app refuses to start. Copy to `backend/.env.test`.                                                                      |
| `frontend/.env.example`     | `BACKEND_URL`, the backend the Next.js server proxies `/api/*` to.                                                                                                                                |

## Scripts

Run inside `backend/` or `frontend/`.

| Command                                                        | What it does                                      |
| -------------------------------------------------------------- | ------------------------------------------------- |
| `npm run dev`                                                  | Dev server with reload (frontend and backend)     |
| `npm run build`                                                | Production build                                  |
| `npm run lint`                                                 | ESLint                                            |
| `npm run typecheck`                                            | TypeScript check                                  |
| `npm run format:check`                                         | Prettier check (`npm run format` to fix)          |
| `npm test`                                                     | Unit tests                                        |
| `npm run test:e2e`                                             | Backend end-to-end tests                          |
| `npm run migration:run`                                        | Backend: apply database migrations                |
| `npm run seed`                                                 | Backend: create the admin account from env        |
| `npm run migration:generate -- src/database/migrations/<Name>` | Backend: generate a migration from entity changes |

> **Run backend tests through the npm scripts.** NestJS 12 packages are ESM-only, so the scripts start Jest with `node --experimental-vm-modules`. Bare `npx jest` fails with "Must use import to load ES Module".

## How the frontend and backend work together

### Architecture

The browser only ever talks to the Next.js origin. Next.js forwards every `/api/*` request to the NestJS API, so the backend's httpOnly cookies are first-party cookies of the web app.

```mermaid
flowchart LR
  B["Browser<br/>React UI + Zustand store"] -->|"/api/* (same origin :3000)"| N["Next.js<br/>proxy.ts + rewrite"]
  N -->|"BACKEND_URL (:4000)"| A["NestJS API<br/>guards, services"]
  A --> D[("PostgreSQL<br/>users, refresh_tokens,<br/>reset + verify tokens")]
  A -->|SMTP| M["Mail server"]
```

| Cookie | Set by | Lifetime | Purpose |
| --- | --- | --- | --- |
| `access_token` | backend | 15 min | Proves who you are on every API call |
| `refresh_token` | backend | 7 days | Only sent to `/api/auth/*`; used to get a new access token |
| `has_session` | backend | 7 days | Contains no secret; lets `proxy.ts` redirect anonymous visitors before a page renders |

All three are httpOnly, so JavaScript in the browser can never read them. Nothing auth-related is stored in `localStorage` or `sessionStorage`.

### Register and log in

```mermaid
sequenceDiagram
  actor U as User
  participant W as Web app (Next.js)
  participant A as API (NestJS)
  participant D as PostgreSQL
  participant M as Mail server
  U->>W: Fill in the register form (Zod validation)
  W->>A: POST /api/auth/register
  A->>D: Insert user (bcrypt password hash)
  A-->>M: Send verification email
  A-->>W: 201 { user }
  W-->>U: Redirect to /login
  U->>W: Submit email and password
  W->>A: POST /api/auth/login
  A->>D: Check password, store hashed refresh token
  A-->>W: { user } + Set-Cookie x3
  W-->>U: Redirect to the requested page (or /dashboard)
```

### Calling a protected page or API

1. `proxy.ts` checks for the `has_session` cookie. No cookie means a redirect to `/login?next=<page>`; nothing protected is rendered.
2. `<AuthGuard>` (the `(protected)` layout) calls `GET /api/users/me` to confirm the session with the backend. While it waits, a spinner is shown.
3. The backend's global guard verifies the access token on every route that is not marked `@Public()`. The backend is the real authority; the frontend checks are conveniences.

### Silent token refresh

```mermaid
sequenceDiagram
  participant W as Web app (api-client)
  participant A as API
  W->>A: GET /api/users/me (access token expired)
  A-->>W: 401 TOKEN_EXPIRED
  Note over W: One refresh call, shared by all failing requests
  W->>A: POST /api/auth/refresh (refresh cookie)
  A-->>W: New cookies, old refresh token revoked
  W->>A: Retry the original request once
  A-->>W: 200
```

- Refresh tokens rotate on every use. If an old, already-rotated token is ever presented again, the API revokes all of that user's sessions (theft detection).
- If the refresh fails, the web app clears its state and sends the user to `/login?expired=1`.

### Log out

`POST /api/auth/logout` revokes the refresh token in the database and clears the three cookies. After that, refreshing with the old token fails, so the session cannot be revived.

### Password reset and email verification

```mermaid
sequenceDiagram
  actor U as User
  participant W as Web app
  participant A as API
  participant M as Mail server
  U->>W: /forgot-password (email)
  W->>A: POST /api/auth/forgot-password
  A-->>M: Email a single-use link (valid 30 min)
  A-->>W: Same 200 answer for known and unknown emails
  U->>W: Open the link: /reset-password?token=...
  W->>A: POST /api/auth/reset-password
  A-->>W: Password changed, all sessions revoked
  W-->>U: Redirect to /login
```

Email verification works the same way: registration emails a 24-hour link to `/verify-email?token=...`, which calls `POST /api/auth/verify-email`. Until then the user sees a banner with a "Resend link" button, and routes that need a verified email answer `403 EMAIL_NOT_VERIFIED`.

### Roles and rate limiting

- `GET /api/users` (the admin user list) needs the `admin` role and a verified email. The web app also hides the Admin link from regular users, but the API enforces it.
- After 5 failed logins for the same IP and email within 15 minutes, the API answers `429 TOO_MANY_REQUESTS` with a `Retry-After` header; the login form shows the wait time and disables the button.
- Every response uses one shape, `{ success, message, data }` or `{ success: false, error: { code, message } }`, and the frontend turns the stable `error.code` into a friendly message.

## Design decisions

- **NestJS modular monolith:** one deployable and one database, with strict module boundaries (modules talk to each other only through exported services). No microservice overhead.
- **Tokens in httpOnly cookies:** the access token (15 min) and refresh token (7 days) are never readable by browser JavaScript and never stored in localStorage.
- **Refresh tokens are stored hashed in the database** and rotated on every refresh, so they can be revoked and reuse can be detected.
- **Consistent API contract:** every response is `{ success, message, data }` or `{ success, error: { code, message, details? } }`, with stable error codes the frontend switches on.
- **Migrations own the schema:** TypeORM `synchronize` is off in every environment.
- **Real email over SMTP:** reset and verification links are sent through the configured SMTP server; send failures are logged and never change an API response. Tests swap the mail service for a recorder.
- **Two layers of rate limiting:** a failed-login counter per IP + email, and request throttling per IP (in memory, so a single instance).
- **No auth library:** no NextAuth or Passport; the flow is implemented explicitly.

## Documentation

- Setup and API reference: [backend/README.md](backend/README.md) · [frontend/README.md](frontend/README.md)
- Feature docs: [backend/docs](backend/docs/README.md) · [frontend/docs](frontend/docs/README.md)
- Requirements: [backend/requirement](backend/requirement) · [frontend/requirement](frontend/requirement)
- Test cases: [backend/test-cases](backend/test-cases) · [frontend/test-cases](frontend/test-cases)
