# Test Cases — Auth Store (Zustand) (Frontend)

**Requirement:** [../requirement/state-management.md](../requirement/state-management.md) · **Target:** `store/auth-store.ts`
**Setup:** reset the store between tests (`useAuthStore.setState(initialState)`).

---

### TC-FE-STATE-001 · Initial state
**Type:** Unit (Jest) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Expected:** `user = null`, `status = "idle"`.

---

### TC-FE-STATE-002 · `setUser` and `clear` transitions
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `setUser(jane)` → check; `clear()` → check.
**Expected:** `authenticated` with Jane → `unauthenticated` with `user = null`.

---

### TC-FE-STATE-003 · `bootstrap` success and failure
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** (a) `/users/me` mock resolves → `bootstrap()`; (b) mock rejects → `bootstrap()`.
**Expected:** (a) `loading` → `authenticated`; (b) `loading` → `unauthenticated`.

---

### TC-FE-STATE-004 · `bootstrap` is single-flight
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Call `bootstrap()` three times concurrently.
**Expected:** `/users/me` requested once.

---

### TC-FE-STATE-005 · Nothing persisted to browser storage
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Spy on `localStorage.setItem` and `sessionStorage.setItem`; run `setUser`, `bootstrap`, `clear`.
**Expected:** neither spy called.

---

### TC-FE-STATE-006 · Session restored after page reload
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in; hard-reload `/dashboard`.
**Expected:** still logged in (name shown) — rehydrated via `/api/users/me`, not from storage.
