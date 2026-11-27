# Test Cases — Token Refresh (Backend)

**Requirement:** [../requirement/token-refresh.md](../requirement/token-refresh.md) · **Endpoint:** `POST /api/auth/refresh`
**Common precondition:** default user registered and logged in with a `supertest.agent` (cookies kept).

---

### TC-BE-REF-001 · Valid refresh token issues new tokens and rotates
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST `/api/auth/refresh` with the agent.
**Expected:**
- 200, `data.user` present; new `access_token`, `refresh_token`, `has_session` cookies set.
- New refresh value ≠ old value.
- Old DB row: `revoked_at` set, `replaced_by_id` = new row id. New row active.

---

### TC-BE-REF-002 · New access token works on a protected route
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Refresh, then GET `/api/users/me` with only the new access cookie.
**Expected:** 200.

---

### TC-BE-REF-003 · Missing refresh cookie
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST refresh with a fresh client (no cookies).
**Expected:** 401, `error.code = "UNAUTHENTICATED"`.

---

### TC-BE-REF-004 · Unknown / tampered refresh token
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST refresh with `Cookie: refresh_token=random-garbage`.
**Expected:** 401 `INVALID_REFRESH_TOKEN`; auth cookies cleared (Max-Age=0).

---

### TC-BE-REF-005 · Expired refresh token
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Login; set the row's `expires_at` to the past in DB; POST refresh.
**Expected:** 401 `INVALID_REFRESH_TOKEN`.

---

### TC-BE-REF-006 · Reuse of a rotated token revokes all sessions
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:**
1. Save refresh token R1; refresh → get R2.
2. Login again from a second agent → R3.
3. POST refresh with R1 again.

**Expected:** step 3 → 401; in DB, R2 and R3 rows now have `revoked_at` set; refreshing with R2 or R3 → 401.

---

### TC-BE-REF-007 · Role changes are picked up on refresh
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Login as user; update `role` to `admin` in DB; refresh; decode new access token.
**Expected:** `role = "admin"` in the new token.

---

### TC-BE-REF-008 · Rotation is transactional
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** `TokenService.rotate` with the insert of the new row mocked to throw.
**Expected:** error propagates; old token **not** revoked (transaction rolled back).

---

### TC-BE-REF-009 · Refresh cookie is not sent to non-auth paths
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Inspect cookie options produced by `CookieService` for `refresh_token`.
**Expected:** `path = "/api/auth"`, `httpOnly = true`, `sameSite = "strict"`.
