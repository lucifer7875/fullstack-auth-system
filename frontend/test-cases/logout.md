# Test Cases — Logout (Frontend)

**Requirement:** [../requirement/logout.md](../requirement/logout.md) · **Target:** nav "Log out" button in `(protected)/layout.tsx`

---

### TC-FE-OUT-001 · Logout calls API, clears store and redirects
**Type:** Unit (Jest + RTL) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Store authenticated; click "Log out"; logout API mock resolves.
**Expected:** `POST /auth/logout` called once; store `user = null`, `status = "unauthenticated"`; `router.replace('/login')`.

---

### TC-FE-OUT-002 · Logout still completes when the API fails
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Logout API mock rejects (network error); click "Log out".
**Expected:** store cleared and redirected to `/login` anyway.

---

### TC-FE-OUT-003 · Button shows loading and cannot double-fire
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API pending; click twice.
**Expected:** button disabled "Logging out…"; API called once.

---

### TC-FE-OUT-004 · Protected pages unreachable after logout (incl. Back button)
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in → open `/profile` → log out → press browser Back → type `/dashboard` in the URL bar.
**Expected:** every attempt ends on `/login`; no protected data flashes; Cookies panel shows no auth cookies.

---

### TC-FE-OUT-005 · Old session cannot be refreshed after logout
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Before logout copy the `refresh_token` cookie value; log out; send `POST /api/auth/refresh` with that cookie (curl / Postman).
**Expected:** 401 (also covered automatically by TC-BE-OUT-003).
