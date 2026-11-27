# Test Cases — Transparent Token Refresh (Frontend)

**Requirement:** [../requirement/token-refresh.md](../requirement/token-refresh.md) · **Target:** `lib/api-client.ts` (Axios interceptor)
**Test setup:** Axios mocked with MSW or `axios-mock-adapter`; `useAuthStore` and router mocked.

---

### TC-FE-REF-001 · Expired access token is refreshed and request retried ⭐
**Type:** Unit (Jest) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `GET /users/me` → first 401 `TOKEN_EXPIRED`; `/auth/refresh` → 200; retry `/users/me` → 200.
**Expected:** caller receives the 200 data; `/auth/refresh` called once; `/users/me` called twice; store `setUser` called.

---

### TC-FE-REF-002 · `UNAUTHENTICATED` (cookie already dropped) also triggers refresh
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Same as 001 but first response is 401 `UNAUTHENTICATED`.
**Expected:** refresh attempted, request retried, caller gets 200.

---

### TC-FE-REF-003 · Parallel 401s share one refresh (single-flight) ⭐
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Fire 3 requests at once; all get 401 `TOKEN_EXPIRED`; refresh responds after a delay.
**Expected:** exactly **one** `/auth/refresh` call; all 3 requests retried and resolved.

---

### TC-FE-REF-004 · Refresh failure logs the user out
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `/users/me` → 401; `/auth/refresh` → 401.
**Expected:** store `clear()` called; `router.replace('/login?expired=1&next=<current path>')`; caller's promise rejects.

---

### TC-FE-REF-005 · No infinite retry loop
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Refresh → 200 but the retried request returns 401 again.
**Expected:** no second refresh for that request; error propagated; total refresh calls = 1.

---

### TC-FE-REF-006 · Auth endpoints are never auto-refreshed
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** `/auth/login` → 401 `INVALID_CREDENTIALS`.
**Expected:** no `/auth/refresh` call; error passed to the form.

---

### TC-FE-REF-007 · Non-401 errors pass through untouched
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Request returns 422 / 500 / 429.
**Expected:** no refresh; caller receives the original error.

---

### TC-FE-REF-008 · Session survives access-token expiry in the browser
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in; in DevTools delete only the `access_token` cookie (simulates 15-min expiry); reload `/profile`.
**Expected:** profile loads without a login prompt; Network tab shows `/api/auth/refresh` → 200 then `/api/users/me` → 200.
