# Test Cases — User Login (Backend)

**Requirement:** [../requirement/user-login.md](../requirement/user-login.md) · **Endpoint:** `POST /api/auth/login`
**Common precondition:** default test user registered.

---

### TC-BE-LOGIN-001 · Successful login sets httpOnly token cookies
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Requirement:** §3.4, §5
**Steps:** POST `{ "email": "jane@example.com", "password": "Str0ng!Pass" }`.
**Expected:**
- 200, `data.user` with safe fields only.
- `Set-Cookie` contains `access_token` (HttpOnly, Path=/, Max-Age=900), `refresh_token` (HttpOnly, Path=/api/auth, Max-Age=604800, SameSite=Strict), `has_session` (HttpOnly).

---

### TC-BE-LOGIN-002 · Tokens are not in the response body
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Same as 001; serialise the body.
**Expected:** body string contains neither the access JWT nor the refresh token value, nor `passwordHash`.

---

### TC-BE-LOGIN-003 · Wrong password and unknown email return identical 401
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Requirement:** §3.3
**Steps:**
1. POST with correct email + wrong password.
2. POST with `ghost@example.com` + any password.

**Expected:** both 401, `error.code = "INVALID_CREDENTIALS"`, `error.message = "Invalid email or password"`; bodies are byte-identical. No cookies set.

---

### TC-BE-LOGIN-004 · Refresh token stored only as a hash
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Login; read `refresh_token` cookie value; query `refresh_tokens` for the user.
**Expected:** one row; `token_hash` = SHA-256(cookie value); no column equals the raw cookie value; `expires_at` ≈ now + 7 days; `revoked_at` null.

---

### TC-BE-LOGIN-005 · Access JWT claims and lifetime
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Login; decode (not verify) the `access_token` cookie.
**Expected:** `sub` = user id, `role` = `"user"`, `exp − iat` = 900 s, `alg` = HS256, `iss`/`aud` present; no email/password in payload.

---

### TC-BE-LOGIN-006 · Invalid input → 422
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Test data:** `{ "email": "bad", "password": "x" }`, `{ "email": "jane@example.com", "password": "" }`, `{}`.
**Expected:** each 422 with field `details`; no DB lookup side-effects (no token rows).

---

### TC-BE-LOGIN-007 · Login is case-insensitive on email
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST with `"JANE@EXAMPLE.COM"` + correct password.
**Expected:** 200.

---

### TC-BE-LOGIN-008 · Each login creates a separate session
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Login twice.
**Expected:** two active `refresh_tokens` rows; both refresh tokens work independently.

---

### TC-BE-LOGIN-009 · Unknown-email path still runs a bcrypt compare (timing)
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Call `AuthService.login` with an unknown email, `bcrypt.compare` spied.
**Expected:** `compare` called once (dummy hash) before throwing `INVALID_CREDENTIALS`.

---

### TC-BE-LOGIN-010 · `Secure` cookie flag in production config
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Build cookie options with `COOKIE_SECURE=true`.
**Expected:** all three cookies have `secure: true`; with `false` they don't.
