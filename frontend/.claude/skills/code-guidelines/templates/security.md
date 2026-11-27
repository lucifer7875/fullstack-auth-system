# Security — auth-frontend

Model: the NestJS backend sets httpOnly auth cookies (SameSite=Lax / Strict, Secure in prod — `../backend/requirement/`);
the browser reaches it through the same-origin `/api` rewrite in `next.config.ts`. The backend is the authority;
frontend checks are UX and defence in depth. Rule IDs → `../../project-code-review/templates/review-checklist.md`.

## Validation
- Every form validates with its Zod schema before the API call; the schema mirrors the backend DTO rules (SEC-A9).
  - ✅ `email: z.email()` in `src/features/auth/schemas.ts` (`proposed — confirm`)
  - ❌ submitting `getValues()` with no resolver
- Query params (`next`, `expired`, reset / verify `token`) are checked for type and length before use (SEC-A1).

## Escaping and raw HTML
- Render text through JSX; `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` are banned (SEC-A2, SEC-A6).
  - ✅ `<p>{message}</p>`
  - ❌ `<p dangerouslySetInnerHTML={{ __html: message }} />`
- A user-supplied URL in `href` / `src` must be a relative path or `https:` (SEC-A7).
- `target="_blank"` links carry `rel="noopener noreferrer"` (SEC-A8).

## Redirects
- `?next=` is used only when it starts with one `/` and not `//` or `/\`; otherwise go to `/dashboard` (SEC-A3)
  (`proposed — confirm`, req `protected-routes.md`).
  - ✅ `const target = next?.startsWith('/') && !/^\/[/\\]/.test(next) ? next : '/dashboard';`
  - ❌ `router.replace(searchParams.get('next') ?? '/dashboard')`

## Secrets and env
- `BACKEND_URL` is read only in `next.config.ts`; no secret goes into client code or a `NEXT_PUBLIC_*` var (SEC-A11).
  - ✅ `new URL(process.env.BACKEND_URL).origin` in `next.config.ts` (code)
  - ❌ `const API_KEY = 'sk_live_…'` in `src/`
- `.env.local` is git-ignored (`.gitignore: .env.*`); `.env.example` lists every key with a comment, no real value
  (SEC-B8). The pre-commit hook blocks staged `.env*` files.
- No token, password or email in a URL we build (SEC-A4).

## Tokens and session
- Tokens never reach JS: no `localStorage` / `sessionStorage` / Zustand `persist` / `document.cookie` for auth (SEC-A12).
  - ✅ `withCredentials: true` (`src/lib/api-client.ts`)
  - ❌ `localStorage.setItem('accessToken', token)`
- Logout: `POST /api/auth/logout`, then `useAuthStore.getState().clear()` and `router.replace('/login')`, even when the
  request fails (SEC-A13, req `logout.md`).
- Refresh happens only in the interceptor: one shared request, one retry (req `token-refresh.md`).
- `proxy.ts` and `<AuthGuard>` are UX; the backend guards every protected endpoint (SEC-A5).

## CSRF and headers
- State changes use POST / PATCH / DELETE through `apiClient`, never GET (SameSite=Lax sends cookies on top-level GET) (SEC-A14).
  - ✅ `apiClient.post('/auth/logout')`
  - ❌ `<a href="/api/auth/logout">`
- Keep `next.config.ts › headers()`; a Content-Security-Policy is not set yet — policy `TODO: confirm` (SEC-A16).
- Third-party scripts load through `next/script` with a pinned version + SRI (SEC-A15); none exist today.

## Logging
- No `console.*` of user objects, form values, tokens or raw API error bodies (SEC-A17, `error-handling.md › Never log`).

## Dependencies
- Audit: `npm audit --audit-level=high` (pre-push). Baseline 2026-11-27: 18 moderate, 0 high, 0 critical.
- New dependency → `npm install --save-exact <pkg>`, state why in the PR, re-run the audit. Axios stays pinned
  (named in a 2026 supply-chain report, `STACK.md`).

## OWASP Top 10 map
| Category | Control here |
| --- | --- |
| A01 Broken access control | `(protected)/` + `proxy.ts` + backend guards (SEC-A5, STD-7) |
| A03 Injection / XSS | JSX escaping, raw-HTML ban (SEC-A2, SEC-A6) |
| A05 Security misconfiguration | `next.config.ts` headers, `poweredByHeader: false` |
| A06 Vulnerable components | `npm audit`, exact versions |
| A07 Identification and auth failures | interceptor refresh, logout clears the store (SEC-A13) |
| A09 Logging failures | `error-handling.md` |

## Issues found at setup (2026-11-27)
- None: `.env.local` is not tracked (`git ls-files`), no secrets in `src/`.

Full checklist: [security-checklist.md](security-checklist.md)
