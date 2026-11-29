# Auth Backend

REST API for the full stack authentication system, built with NestJS (modular monolith), TypeORM and PostgreSQL. It provides registration, login, rotating refresh tokens, logout and a user profile endpoint, plus the optional extras: password reset and email verification (real SMTP), roles with an admin user list, and login rate limiting.

The web client is in [`../frontend`](../frontend/README.md). See the [root README](../README.md) for the whole project.

## Prerequisites

- Node.js 24 or newer (26 LTS recommended) and npm
- PostgreSQL 13 or newer (18 recommended; `gen_random_uuid()` must be available)
- An SMTP server for the password-reset and verification emails (a local catcher such as MailHog or Mailpit on port 1025 works for development)

## Setup

### 1. Create the databases

```bash
createdb auth_db
createdb auth_db_test        # only needed to run the e2e tests
```

Or with `psql`: `CREATE DATABASE auth_db;`

### 2. Configure the environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`. Every variable is validated at startup, and the app refuses to start with a missing or weak value, naming the variable.

| Variable                                      | Example                               | Notes                                                                                      |
| --------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| `NODE_ENV`                                    | `development`                         | `development`, `test` or `production`                                                      |
| `PORT`                                        | `4000`                                | API port                                                                                   |
| `CLIENT_ORIGIN`                               | `http://localhost:3000`               | The only origin CORS allows (the web app)                                                  |
| `APP_URL`                                     | `http://localhost:3000`               | Base of the links in emails                                                                |
| `DB_TYPE`                                     | `postgres`                            | Only `postgres` is supported                                                               |
| `DB_HOST` / `DB_PORT`                         | `localhost` / `5432`                  |                                                                                            |
| `DB_NAME`                                     | `auth_db`                             | With `NODE_ENV=test` it must end in `_test`                                                |
| `DB_USER` / `DB_PASSWORD`                     | `postgres` / `"…"`                    | Quote passwords containing `#`, `$` or spaces                                              |
| `JWT_ACCESS_SECRET`                           | random, 32+ chars                     | Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `JWT_ACCESS_EXPIRES_IN`                       | `15m`                                 | Format `15m`, `1h`, `7d`                                                                   |
| `REFRESH_TOKEN_EXPIRES_DAYS`                  | `7`                                   |                                                                                            |
| `BCRYPT_ROUNDS`                               | `12`                                  | 4–15                                                                                       |
| `COOKIE_SECURE`                               | `false`                               | `true` when served over HTTPS                                                              |
| `SMTP_HOST` / `SMTP_PORT`                     | `localhost` / `1025`                  |                                                                                            |
| `SMTP_SECURE`                                 | `false`                               | `true` only for implicit TLS (port 465)                                                    |
| `SMTP_TLS_REJECT_UNAUTHORIZED`                | `true`                                | `false` only for an internal relay whose certificate does not match the host / IP          |
| `SMTP_USER` / `SMTP_PASSWORD`                 | empty                                 | Leave empty for relays without authentication                                              |
| `MAIL_FROM`                                   | `"Auth System <noreply@example.com>"` | `From` header                                                                              |
| `LOGIN_MAX_ATTEMPTS` / `LOGIN_WINDOW_MINUTES` | `5` / `15`                            | Failed-login limit per IP and email                                                        |
| `RATE_LIMIT_ENABLED`                          | `true`                                | Request throttling switch (failed-login limiting is always on)                             |
| `TRUST_PROXY`                                 | `false`                               | `true` only behind a reverse proxy                                                         |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`    | optional                              | Used by `npm run seed`                                                                     |

`.env` is git-ignored; only `.env.example` and `.env.test.example` are committed. Never commit real credentials.

### 3. Install, migrate, seed, run

```bash
npm install
npm run migration:run        # creates all tables
npm run seed                 # optional: creates the admin from SEED_ADMIN_*
npm run dev                  # http://localhost:4000/api (same as npm run start:dev)
```

- Health check: `GET http://localhost:4000/api/health`
- Swagger UI: `http://localhost:4000/api/docs` (disabled when `NODE_ENV=production`)

> If `npm install` reports blocked install scripts for `bcrypt`, run `npm approve-scripts bcrypt`. `bcrypt` ships prebuilt binaries for common platforms.

## Scripts

| Command                                                         | What it does                                            |
| --------------------------------------------------------------- | ------------------------------------------------------- |
| `npm run dev` (or `start:dev`)                                  | Dev server with reload                                  |
| `npm run build` / `npm run start:prod`                          | Compile / run the build                                 |
| `npm run lint` · `npm run format:check` · `npm run typecheck`   | Static checks                                           |
| `npm test`                                                      | Unit tests                                              |
| `npm run test:e2e`                                              | End-to-end tests (needs `.env.test` and `auth_db_test`) |
| `npm run test:cov`                                              | Unit tests with coverage                                |
| `npm run migration:run` / `migration:revert` / `migration:show` | Apply, undo, list migrations                            |
| `npm run migration:generate -- src/database/migrations/<Name>`  | Generate a migration from entity changes                |
| `npm run seed`                                                  | Create the admin account (idempotent)                   |

> Run tests through the npm scripts. NestJS 12 packages are ESM-only, so the scripts start Jest with `node --experimental-vm-modules`; bare `npx jest` fails.

### Running the e2e tests

```bash
cp .env.test.example .env.test       # set DB_PASSWORD
NODE_ENV=test npm run migration:run  # migrates auth_db_test
npm run test:e2e
```

E2E specs replace the mail service with a recorder, so no email is sent.

## API

| Method | Path                            | Auth           | Purpose                                            |
| ------ | ------------------------------- | -------------- | -------------------------------------------------- |
| POST   | `/api/auth/register`            | public         | Create an account (does not log in)                |
| POST   | `/api/auth/login`               | public         | Log in; sets httpOnly cookies                      |
| POST   | `/api/auth/refresh`             | refresh cookie | Rotate the refresh token, issue a new access token |
| POST   | `/api/auth/logout`              | refresh cookie | Revoke the refresh token, clear cookies            |
| GET    | `/api/users/me`                 | access token   | Current user's profile                             |
| POST   | `/api/auth/forgot-password`     | public         | Email a reset link                                 |
| POST   | `/api/auth/reset-password`      | public         | Set a new password with the token                  |
| POST   | `/api/auth/verify-email`        | public         | Verify the email with the token                    |
| POST   | `/api/auth/resend-verification` | access token   | Send a new verification link                       |
| GET    | `/api/users?page&limit`         | admin          | Paginated user list                                |
| GET    | `/api/health`                   | public         | Liveness check                                     |

Every response is `{ success, message, data }` or `{ success: false, error: { code, message, details? } }`. Tokens travel only in httpOnly cookies (`access_token`, `refresh_token`, `has_session`), never in a JSON body. Swagger accepts `Authorization: Bearer <access token>` for manual testing.

## Project structure

```
src/
├── common/      # error codes, decorators, filter, interceptor, utils
├── config/      # environment contract and validation
├── database/    # TypeORM options, CLI data source, migrations/, seeds/
└── modules/
    ├── auth/    # register, login, refresh, logout, guards, reset + verification tokens
    ├── users/   # user entity, profile, admin list
    ├── mail/    # SMTP sender behind MailService
    └── health/
test/            # e2e specs and helpers
docs/            # feature docs (docs/README.md is the index)
requirement/     # specs · test-cases/  # test tickets
```

## Troubleshooting

| Symptom                                             | Fix                                                                                                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Invalid environment configuration: …`              | The message names the variable; fix it in `.env`                                                                                                    |
| `ECONNREFUSED 127.0.0.1:5432`                       | PostgreSQL is not running, or `DB_HOST` / `DB_PORT` is wrong                                                                                        |
| `Must use import to load ES Module`                 | You ran `npx jest`; use `npm test`                                                                                                                  |
| `Hostname/IP does not match certificate's altnames` | The relay's TLS certificate is not issued for that host; connect by its DNS name, or for an internal relay set `SMTP_TLS_REJECT_UNAUTHORIZED=false` |
| Emails never arrive                                 | Check `SMTP_*`; send failures are logged (`Could not send … email`) but never fail the request                                                      |
| Every client shares one rate-limit bucket           | Set `TRUST_PROXY=true` when running behind a proxy                                                                                                  |
| `DB_NAME must end with "_test"`                     | You ran with `NODE_ENV=test` against a non-test database                                                                                            |

## More documentation

- Feature docs: [docs/README.md](docs/README.md)
- Specs: [requirement](requirement) · test tickets: [test-cases](test-cases) · stack and versions: [STACK.md](STACK.md)
