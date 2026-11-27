# Test Cases — Email Verification (Frontend) — OPTIONAL

**Requirement:** [../requirement/bonus-email-verification.md](../requirement/bonus-email-verification.md) · **Route:** `/verify-email?token=…`

---

### TC-FE-VER-001 · Verify page success
**Type:** Unit (Jest + RTL) · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** `?token=abc`; API resolves 200.
**Expected:** "Verifying…" then "Email verified!"; API called exactly **once** (even under React Strict Mode double effects).

---

### TC-FE-VER-002 · Verify page with invalid / expired token
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** API rejects 400 `INVALID_OR_EXPIRED_TOKEN`.
**Expected:** "This link is invalid or has expired"; "Resend link" button if logged in.

---

### TC-FE-VER-003 · Unverified banner on protected pages
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Store user `emailVerified = false`; render protected layout; then with `true`.
**Expected:** banner "Please verify your email." shown only when false.

---

### TC-FE-VER-004 · Resend link
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Click "Resend link"; API resolves.
**Expected:** `POST /auth/resend-verification` called; confirmation toast; button disabled while pending.

---

### TC-FE-VER-005 · `403 EMAIL_NOT_VERIFIED` handled
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** A gated page's API returns 403 `EMAIL_NOT_VERIFIED`.
**Expected:** "Please verify your email to access this page."

---

### TC-FE-VER-006 · Full verification flow in the browser
**Type:** Manual · **Priority:** P3 · **Automate:** No · **Status:** To Do
**Steps:** Register → log in (banner visible) → open the link from the backend log.
**Expected:** "Email verified!"; banner gone after returning to the dashboard.
