# Test Cases — Password Reset (Backend) — OPTIONAL

**Requirement:** [../requirement/bonus-password-reset.md](../requirement/bonus-password-reset.md) · **Endpoints:** `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
Only applicable if the bonus feature is built.

---

### TC-BE-RST-001 · Known and unknown emails get identical responses
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** POST forgot-password with `jane@example.com`, then with `ghost@example.com`.
**Expected:** both 200 with the same body; a token row exists only for Jane.

---

### TC-BE-RST-002 · Reset link is logged (mock email)
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Spy on `MailService.send` (or Logger); POST forgot-password for Jane.
**Expected:** called once with a link `…/reset-password?token=<raw>`; DB stores only SHA-256(raw).

---

### TC-BE-RST-003 · Valid token resets the password
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Capture raw token from 002; POST reset-password `{ token, password: "N3wStr0ng!Pass" }`; login with old and new passwords.
**Expected:** reset → 200; old password → 401; new password → 200.

---

### TC-BE-RST-004 · Reset revokes all existing sessions
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Login (save refresh R); perform reset; POST refresh with R.
**Expected:** 401.

---

### TC-BE-RST-005 · Token is single-use
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Use the same token twice.
**Expected:** second call → 400 `INVALID_OR_EXPIRED_TOKEN`.

---

### TC-BE-RST-006 · Expired token rejected
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Set `expires_at` in the past; call reset.
**Expected:** 400 `INVALID_OR_EXPIRED_TOKEN`; password unchanged.

---

### TC-BE-RST-007 · New password must meet the rules
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Reset with `"weak"`.
**Expected:** 422 on `password`; token **not** consumed (still usable).
