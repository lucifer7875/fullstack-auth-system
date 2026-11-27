# Test Cases — Protected Routes (Frontend)

**Requirement:** [../requirement/protected-routes.md](../requirement/protected-routes.md) · **Targets:** `src/proxy.ts`, `<AuthGuard>` in `(protected)/layout.tsx`

---

### TC-FE-ROUTE-001 · `proxy.ts` redirects anonymous users from protected paths ⭐
**Type:** Unit (Jest, node env) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Call `proxy(new NextRequest('http://localhost:3000/profile'))` with no cookies; repeat for `/dashboard`.
**Expected:** redirect response to `/login?next=%2Fprofile` / `/login?next=%2Fdashboard`.

---

### TC-FE-ROUTE-002 · `proxy.ts` lets requests with a session through
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Request `/profile` with cookie `has_session=1`.
**Expected:** `NextResponse.next()` (no redirect).

---

### TC-FE-ROUTE-003 · Logged-in user is sent away from login/register
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Request `/login` and `/register` with `has_session=1`.
**Expected:** redirect to `/dashboard`.

---

### TC-FE-ROUTE-004 · `<AuthGuard>` redirects when session is invalid ⭐
**Type:** Unit (Jest + RTL) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `bootstrap()` mock sets status `unauthenticated`; render `<AuthGuard><p>secret</p></AuthGuard>` at `/profile`.
**Expected:** `router.replace('/login?next=/profile')`; text "secret" never rendered.

---

### TC-FE-ROUTE-005 · `<AuthGuard>` shows spinner while checking
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `bootstrap()` pending.
**Expected:** spinner visible; children not rendered (no flash of protected content).

---

### TC-FE-ROUTE-006 · `<AuthGuard>` renders children when authenticated
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Store `authenticated` with a user.
**Expected:** children rendered; `bootstrap()` not called again.

---

### TC-FE-ROUTE-007 · Return to originally requested page after login
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Logged out → open `/profile` → redirected to login → log in.
**Expected:** lands on `/profile`.

---

### TC-FE-ROUTE-008 · Cookie removed mid-session
**Type:** Manual · **Priority:** P2 · **Automate:** No · **Status:** To Do
**Steps:** Logged in on `/dashboard`; delete all cookies in DevTools; click "Profile".
**Expected:** redirected to `/login`.
