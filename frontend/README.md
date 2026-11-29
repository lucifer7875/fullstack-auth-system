# Auth Frontend

Web client for the full stack authentication system, built with Next.js (App Router). It provides registration, login, transparent token refresh, logout, protected pages and a profile page, plus the optional extras: password reset, email verification, an admin user list and clear rate-limit feedback.

It needs the NestJS API in [`../backend`](../backend/README.md) to be running. See the [root README](../README.md) for the whole project.

## Prerequisites

- Node.js 24 or newer (26 LTS recommended) and npm
- The backend running (default `http://localhost:4000`), with its database migrated

## Setup

```bash
cd frontend
cp .env.example .env.local   # set BACKEND_URL if the API is not on http://localhost:4000
npm install
npm run dev                  # http://localhost:3000
```

Start the backend first (`cd ../backend && npm run dev`), otherwise every API call fails with "Something went wrong".

### Environment

| Variable      | Example                 | Purpose                                                                                                                         |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `BACKEND_URL` | `http://localhost:4000` | Where Next proxies `/api/*` to. Read on the server only in `next.config.ts`; never exposed to the browser. Required at startup. |

`.env.local` is git-ignored; only `.env.example` is committed. There are no `NEXT_PUBLIC_*` variables and nothing secret ships to the browser.

## Scripts

| Command                | What it does                           |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Dev server with reload                 |
| `npm run build`        | Production build                       |
| `npm start`            | Serve the production build             |
| `npm run lint`         | ESLint (`lint:fix` to auto-fix)        |
| `npm run typecheck`    | TypeScript check                       |
| `npm run format:check` | Prettier check (`npm run format` fixes) |
| `npm test`             | Jest + React Testing Library           |
| `npm run test:cov`     | Tests with coverage                    |

## How it talks to the backend

```
Browser --(same origin: :3000/api/*)--> Next.js rewrite --> NestJS API (BACKEND_URL/api/*)
```

- The browser only calls its own origin. `next.config.ts` rewrites `/api/:path*` to `BACKEND_URL`, so the backend's `Set-Cookie` headers become first-party cookies: no CORS or third-party-cookie problems.
- Tokens live in httpOnly cookies (`access_token`, `refresh_token`, `has_session`). Client code never reads them, and nothing auth-related is stored in `localStorage`, `sessionStorage` or Zustand.
- Every call goes through `src/lib/api-client.ts`. On a 401 it refreshes the session once (parallel failures share one `/auth/refresh` call), retries the original request, and otherwise sends the user to `/login?expired=1`.

## Routes

| Route                                                  | Access                                               | Purpose                              |
| ------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------ |
| `/`                                                    | Public                                               | Landing page                         |
| `/login`, `/register`                                  | Public only (logged-in users go to `/dashboard`)     | Auth forms                           |
| `/forgot-password`, `/reset-password?token=`           | Public                                               | Password reset (bonus)               |
| `/verify-email?token=`                                 | Public                                               | Email verification (bonus)           |
| `/dashboard`, `/profile`                               | Logged in                                            | Greeting; name, email, member since  |
| `/admin/users`                                         | Logged in + `admin` role                             | Paginated user list (bonus)          |

Protection has two layers: `src/proxy.ts` redirects visitors without the `has_session` cookie before the page renders, and `<AuthGuard>` in `src/app/(protected)/layout.tsx` confirms the session with `GET /api/users/me`. The backend remains the real authority.

## Project structure

```
src/
├── app/
│   ├── (public)/        # login, register, forgot/reset password, verify email
│   ├── (protected)/     # layout guard + dashboard, profile, admin/users
│   ├── error.tsx, not-found.tsx, page.tsx, layout.tsx
├── components/          # ui/ (Button, Alert, Spinner), forms/ (FormField), layout/ (NavBar, banner)
├── features/
│   ├── auth/            # api.ts, Zod schemas, form helpers, forms, AuthGuard, RequireRole
│   └── users/           # dashboard, profile and admin list components
├── lib/                 # api-client (refresh interceptor), errors, safe-redirect, use-remote
├── store/auth-store.ts  # Zustand: user + status, no persistence
├── types/api.ts         # response envelopes and PublicUser
└── proxy.ts             # route protection (Next 16 name for middleware)
```

Test files sit beside the code as `*.test.ts(x)`; shared helpers are in `src/test-utils/`.

## Testing

```bash
npm test
```

Covers the token refresh interceptor (single flight, retry once, no loops), the auth store, `proxy.ts`, `<AuthGuard>`, the login / register / reset / verify forms, the admin list and the profile page. The API is mocked at module level, so tests never need a backend. Manual browser checks are listed in [`test-cases/`](test-cases/README.md).

## Troubleshooting

| Symptom                                                  | Fix                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `BACKEND_URL is not set` when starting                   | Run `cp .env.example .env.local`.                                                                             |
| Every request fails / "Something went wrong"             | Start the backend and check `BACKEND_URL` points at it (restart `npm run dev` after changing it).             |
| Logged out right after login, or redirect loop           | Use the app through `http://localhost:3000`, not the backend port, so cookies are first-party. Clear cookies. |
| Cookies not set on a non-HTTPS deployment                | Keep `COOKIE_SECURE=false` in the backend `.env` unless the site is served over HTTPS.                        |
| Requests hang, then "Something went wrong", after the backend was restarted | The dev server's connection to the backend went stale. Stop `npm run dev` (`Ctrl+C`) and start it again. |
| Reset / verification email does not arrive               | Check the backend `SMTP_*` settings and server log; links point to the backend's `APP_URL`.                   |

## More

- Feature docs: [`docs/`](docs/README.md) · requirements: [`requirement/`](requirement) · test cases: [`test-cases/`](test-cases/README.md)
- Versions and decisions: [`STACK.md`](STACK.md)
