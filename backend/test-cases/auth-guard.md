# Test Cases — Auth Guard (Backend)

**Requirement:** [../requirement/auth-guard.md](../requirement/auth-guard.md) · **Target:** global `JwtAuthGuard`, `@Public()`, `@CurrentUser()`
**Probe endpoint:** `GET /api/users/me` (protected).

---

### TC-BE-GUARD-001 · No token → 401 UNAUTHENTICATED
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/users/me` without cookies or headers.
**Expected:** 401, `error.code = "UNAUTHENTICATED"`.

---

### TC-BE-GUARD-002 · Expired token → 401 TOKEN_EXPIRED
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Sign a JWT with the real secret and `exp` in the past; send as `access_token` cookie.
**Expected:** 401, `error.code = "TOKEN_EXPIRED"`.

---

### TC-BE-GUARD-003 · Tampered / wrong-secret token → 401 INVALID_TOKEN
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Test data:** (a) valid token with one payload character changed; (b) token signed with a different secret.
**Expected:** both 401 `INVALID_TOKEN`.

---

### TC-BE-GUARD-004 · `alg: none` token rejected
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Build an unsigned token `{ alg: "none" }` with a valid-looking payload; run guard.
**Expected:** throws 401 `INVALID_TOKEN`.

---

### TC-BE-GUARD-005 · `@Public()` route skips auth
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/health` and POST `/api/auth/login` without cookies.
**Expected:** not 401 (health → 200; login → 200/401 for credentials, never `UNAUTHENTICATED`).

---

### TC-BE-GUARD-006 · Bearer header accepted (Swagger / Postman)
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Login; send access JWT as `Authorization: Bearer <token>` with no cookie.
**Expected:** 200.

---

### TC-BE-GUARD-007 · Secure by default — route without `@Public()` is protected
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Execute guard with a mocked `ExecutionContext` whose handler has no `@Public()` metadata and no token.
**Expected:** throws 401.

---

### TC-BE-GUARD-008 · `@CurrentUser()` exposes only id and role
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Valid token → guard → read `request.user`.
**Expected:** `{ id, role }` only; matches token `sub` / `role`.
