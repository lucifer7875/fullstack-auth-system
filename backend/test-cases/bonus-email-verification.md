# Test Cases — Email Verification (Backend) — OPTIONAL

**Requirement:** [../requirement/bonus-email-verification.md](../requirement/bonus-email-verification.md) · **Endpoints:** `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`

---

### TC-BE-VER-001 · Registration logs a verification link
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Spy on `MailService`; register Jane.
**Expected:** link `…/verify-email?token=<raw>` sent once; DB stores only the hash; `email_verified_at` is null; `/users/me` shows `emailVerified: false`.

---

### TC-BE-VER-002 · Valid token verifies the email
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** POST verify-email `{ token: raw }`.
**Expected:** 200; `email_verified_at` set; `/users/me` → `emailVerified: true`.

---

### TC-BE-VER-003 · Used or expired token rejected
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** (a) POST verify-email with an unknown random token; (b) register a second user, set their token's `expires_at` in the past, then verify.
**Expected:** both → 400 `INVALID_OR_EXPIRED_TOKEN`; second user stays unverified.
**Note:** re-sending Jane's already-used token after she is verified → 200 (idempotent, per requirement §3).

---

### TC-BE-VER-004 · Unverified user has limited access
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Unverified Jane logs in; GET `/api/users/me`; call an `EmailVerifiedGuard` route (e.g. `/api/users` after promoting to admin).
**Expected:** `/users/me` → 200; restricted route → 403 `EMAIL_NOT_VERIFIED`.

---

### TC-BE-VER-005 · Resend issues a new token and invalidates the old one
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Logged-in unverified user calls resend; try the old token, then the new one.
**Expected:** resend → 200; old token → 400; new token → 200.

---

### TC-BE-VER-006 · Resend requires login
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** POST resend-verification without cookies.
**Expected:** 401.

---

### TC-BE-VER-007 · Seeded admin is already verified
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Run seed; login as admin; GET `/users/me`.
**Expected:** `emailVerified: true`.
