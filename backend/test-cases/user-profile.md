# Test Cases — User Profile (Backend)

**Requirement:** [../requirement/user-profile.md](../requirement/user-profile.md) · **Endpoint:** `GET /api/users/me`

---

### TC-BE-PROF-001 · Logged-in user gets own profile
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Preconditions:** default user logged in.
**Steps:** GET `/api/users/me`.
**Expected:** 200; `data.user.name = "Jane Doe"`, `email = "jane@example.com"`, `createdAt` is an ISO-8601 UTC string matching the DB `created_at`.

---

### TC-BE-PROF-002 · No sensitive fields in profile
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Same as 001; inspect keys.
**Expected:** keys are exactly `id, name, email, role, emailVerified, createdAt`; no `password`, `passwordHash` or token-related fields.

---

### TC-BE-PROF-003 · Anonymous request
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** GET without cookies.
**Expected:** 401 `UNAUTHENTICATED`.

---

### TC-BE-PROF-004 · Deleted user with still-valid access token
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Login; delete the user row in DB; GET `/api/users/me` with the same cookie.
**Expected:** 401 `UNAUTHENTICATED` (not 500, not 404).
