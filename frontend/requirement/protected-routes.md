# Protected Routes

**Priority:** Mandatory
**PDF reference:** Functional Requirement #5 — "At least two pages that require login to access. Redirect unauthenticated users to the login page." Technical → "Protect routes using middleware or a higher-order component / layout guard."

---

## 1. Overview
Two layers of protection (defence in depth):

| Layer | Where | What it checks | Why |
|---|---|---|---|
| 1. **`proxy.ts`** (Next.js 16, formerly `middleware.ts`) | Before the page renders | Presence of the `has_session` cookie | Fast, optimistic redirect — protected HTML is never sent to anonymous users |
| 2. **Layout guard** `(protected)/layout.tsx` → `<AuthGuard>` | Client, on mount | Real session via `GET /api/users/me` (with transparent refresh) | Cookie presence ≠ valid session; this confirms with the backend |

The **backend is the real authority** — every protected API also validates the access token (see `backend/requirement/auth-guard.md`).

## 2. Protected pages (minimum two)
1. `/dashboard` — welcome message "Hello, {name}", links to Profile (and Admin for admins — bonus).
2. `/profile` — see `user-profile.md`.
3. *(Bonus)* `/admin/users` — admin role only.

## 3. Functional requirements
### 3.1 `proxy.ts`
1. `matcher`: `/dashboard/:path*`, `/profile/:path*`, `/admin/:path*`, `/login`, `/register`.
2. Protected path **without** `has_session` cookie → redirect `/login?next=<original path>`.
3. `/login` or `/register` **with** `has_session` → redirect `/dashboard`.
4. Does not call the backend (keeps it fast); does not decode tokens.

### 3.2 `<AuthGuard>` (layout guard)
1. If store status is `idle` → call `authStore.bootstrap()` (`GET /api/users/me`).
2. While `loading` → full-page spinner (no flash of protected content).
3. `authenticated` → render children.
4. `unauthenticated` → `router.replace('/login?next=…')`.
5. *(Bonus RBAC)* `<RequireRole role="admin">` wrapper for `/admin/*`: non-admin → "You don't have permission to view this page" (403 view) with link back to dashboard.

## 4. Acceptance criteria
- [ ] Anonymous visit to `/dashboard` or `/profile` → redirected to `/login?next=/dashboard`.
- [ ] After login, user lands back on the originally requested page.
- [ ] Deleting cookies in DevTools then navigating → redirected to login.
- [ ] Logged-in user visiting `/login` → redirected to `/dashboard`.
- [ ] No protected content flashes before the redirect.
- [ ] Unit test: `<AuthGuard>` redirects when the store is `unauthenticated`.
