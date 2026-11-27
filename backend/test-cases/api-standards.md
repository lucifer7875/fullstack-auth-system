# Test Cases — API Standards (Backend)

**Requirement:** [../requirement/api-standards.md](../requirement/api-standards.md) · **Target:** global interceptor, exception filter, ValidationPipe, Swagger, security headers

---

### TC-BE-API-001 · Success responses use the standard shape
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Call register (201), login (200), `/users/me` (200).
**Expected:** every body = `{ success: true, message: string, data: … }`.

---

### TC-BE-API-002 · Error responses use the standard shape
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Trigger 401 (`/users/me` no cookie), 409 (duplicate register), 422 (invalid register).
**Expected:** every body = `{ success: false, error: { code, message, details? } }`; `details` present only for 422.

---

### TC-BE-API-003 · Unknown route → 404 in standard shape
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/does-not-exist`.
**Expected:** 404, `error.code = "NOT_FOUND"`.

---

### TC-BE-API-004 · Unexpected error → generic 500, no leak
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Pass a plain `Error("SELECT * FROM users failed")` through `AllExceptionsFilter`.
**Expected:** 500, `error.code = "INTERNAL_ERROR"`, generic message; response has no `stack` and does not contain the original message; error is logged.

---

### TC-BE-API-005 · Swagger UI and spec available
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/docs-json`.
**Expected:** 200; OpenAPI 3 JSON containing paths `/api/auth/register`, `/login`, `/refresh`, `/logout`, `/api/users/me`.

---

### TC-BE-API-006 · Security headers present
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/health`.
**Expected:** helmet headers present (e.g. `x-content-type-options: nosniff`); no `x-powered-by`.

---

### TC-BE-API-007 · CORS allows only the frontend origin
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** OPTIONS preflight with `Origin: http://localhost:3000`, then with `Origin: http://evil.com`.
**Expected:** first → `Access-Control-Allow-Origin: http://localhost:3000` + `Allow-Credentials: true`; second → the header is never `http://evil.com` (it keeps naming the configured client origin, so browsers reject the foreign page).
