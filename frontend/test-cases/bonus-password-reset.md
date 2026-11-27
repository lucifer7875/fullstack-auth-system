# Test Cases — Password Reset Pages (Frontend) — OPTIONAL

**Requirement:** [../requirement/bonus-password-reset.md](../requirement/bonus-password-reset.md) · **Routes:** `/forgot-password`, `/reset-password?token=…`

---

### TC-FE-RST-001 · Forgot-password always shows the neutral message
**Type:** Unit (Jest + RTL) · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock resolves 200; submit a valid email.
**Expected:** "If that email is registered, a reset link has been sent." Form hidden or disabled.

---

### TC-FE-RST-002 · Reset page without token
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Render `/reset-password` with no `token` param.
**Expected:** "This link is invalid or has expired" + link to `/forgot-password`; no form.

---

### TC-FE-RST-003 · Reset success redirects to login
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** `?token=abc`; enter matching valid passwords; API resolves.
**Expected:** API called with `{ token: "abc", password }`; `router.replace('/login?reset=1')`.

---

### TC-FE-RST-004 · Invalid / expired token from API
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** API rejects 400 `INVALID_OR_EXPIRED_TOKEN`.
**Expected:** friendly message + "Request a new link".

---

### TC-FE-RST-005 · Full reset flow in the browser
**Type:** Manual · **Priority:** P3 · **Automate:** No · **Status:** To Do
**Steps:** Request a reset → copy the link from the backend log → open it → set a new password → log in with it.
**Expected:** login with the new password works; old password fails.
