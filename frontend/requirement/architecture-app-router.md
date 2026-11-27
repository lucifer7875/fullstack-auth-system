# Frontend Architecture — Next.js App Router

**Priority:** Mandatory
**PDF reference:** Technical Requirements → Frontend ("Use Next.js (App Router or Pages Router — your choice, be ready to justify it)", TypeScript)

---

## 1. Decision: App Router
**Chosen:** App Router (Next.js 16).

Justification (for the walkthrough):
1. It is the default and actively developed router; Pages Router is in maintenance.
2. **Route groups + nested layouts** give a natural "layout guard": every page under `(protected)/` shares one layout that enforces authentication — no per-page HOC.
3. `proxy.ts` (Next.js 16's rename of `middleware.ts`) runs before rendering → unauthenticated users are redirected before a protected page is ever sent.
4. Colocation of loading/error UI (`loading.tsx`, `error.tsx`) directly supports the PDF's "loading states and user-friendly errors".

Trade-off acknowledged: auth pages are mostly **client components** (forms, Zustand); server components are used for static shells only. This keeps cookie/refresh handling in one place (the browser + backend) instead of duplicating it on the Next.js server.

## 2. How the frontend talks to the backend
```
Browser ──(same origin: http://localhost:3000/api/*)──▶ Next.js rewrites ──▶ NestJS API (http://localhost:4000/api/*)
```
- `next.config.ts` **rewrites** `/api/:path*` → `${BACKEND_URL}/api/:path*`.
- Result: the backend's `Set-Cookie` headers become **first-party cookies on the Next.js origin** → httpOnly cookies work without cross-site cookie / CORS problems, and `proxy.ts` can see the `has_session` cookie.
- The browser never sees or stores a token.

## 3. Proposed folder structure
```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # root layout, providers, global styles
│   │   ├── page.tsx                   # landing → links to login/register
│   │   ├── (public)/                  # login, register, forgot/reset password, verify email
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── forgot-password/page.tsx   # bonus
│   │   │   ├── reset-password/page.tsx    # bonus
│   │   │   └── verify-email/page.tsx      # bonus
│   │   └── (protected)/
│   │       ├── layout.tsx             # <AuthGuard> layout guard + nav bar with logout
│   │       ├── dashboard/page.tsx     # protected page #1
│   │       ├── profile/page.tsx       # protected page #2 (PDF req #6)
│   │       └── admin/users/page.tsx   # bonus — admin only
│   ├── components/                    # ui/ (Button, Input, Alert, Spinner), forms/, layout/
│   ├── features/auth/                 # schemas.ts (Zod), api.ts, hooks (useLogin, useLogout…)
│   ├── lib/
│   │   ├── api-client.ts              # Axios instance + refresh interceptor
│   │   └── errors.ts                  # map API error → user-friendly message
│   ├── store/auth-store.ts            # Zustand
│   └── proxy.ts                       # route protection (Next.js 16)
├── __tests__/ (or colocated *.test.tsx)
├── next.config.ts
├── .env.example
└── eslint.config.mjs
```

## 4. Routes
| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing |
| `/login`, `/register` | Public only (logged-in users redirected to `/dashboard`) | Auth forms |
| `/dashboard` | Protected | Welcome page (protected page #1) |
| `/profile` | Protected | Name, email, created date (protected page #2) |
| `/admin/users` | Protected + admin *(bonus)* | User list |
| `/forgot-password`, `/reset-password`, `/verify-email` | Public *(bonus)* | Token flows |

## 5. Acceptance criteria
- [ ] Every protected page lives under `(protected)/` — none can bypass the layout guard.
- [ ] All API calls go through `lib/api-client.ts` (single place for credentials + refresh).
- [ ] No backend URL is hard-coded in components (env-driven rewrite).
