# Test Cases — Logout (Backend)

**Requirement:** [../requirement/logout.md](../requirement/logout.md) · **Endpoint:** `POST /api/auth/logout`
**Common precondition:** default user logged in via `supertest.agent`.

---

### TC-BE-OUT-001 · Logout revokes the refresh token in DB
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST `/api/auth/logout`; query the user's `refresh_tokens` row.
**Expected:** 200 `"Logged out successfully"`; row `revoked_at` is set.

---

### TC-BE-OUT-002 · Logout clears all auth cookies
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST logout; inspect `Set-Cookie`.
**Expected:** `access_token`, `refresh_token` (Path=/api/auth), `has_session` all cleared (`Max-Age=0` / past `Expires`) with the same paths they were set with.

---

### TC-BE-OUT-003 · Refresh after logout fails ⭐ (PDF requirement #4)
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:**
1. Save the refresh cookie value R.
2. POST logout.
3. POST `/api/auth/refresh` with `Cookie: refresh_token=R` (manually re-sent).

**Expected:** step 3 → 401 `INVALID_REFRESH_TOKEN`; no new tokens issued.

---

### TC-BE-OUT-004 · Logout is idempotent
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST logout twice; then POST logout with no cookies at all.
**Expected:** all three → 200.

---

### TC-BE-OUT-005 · Logout affects only the current session
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Login with agent A and agent B; logout with A; refresh with B.
**Expected:** A's token revoked; B's refresh → 200.

---

### TC-BE-OUT-006 · Logout endpoint does not accept GET
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/auth/logout`.
**Expected:** 404 (no route); token not revoked.
