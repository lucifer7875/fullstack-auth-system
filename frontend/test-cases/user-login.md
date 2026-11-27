# Test Cases — Login Page (Frontend)

**Requirement:** [../requirement/user-login.md](../requirement/user-login.md) · **Route:** `/login`

---

### TC-FE-LOGIN-001 · Invalid input shows inline errors, no API call
**Type:** Unit (Jest + RTL) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Type `"bad-email"` in email, leave password empty, submit.
**Expected:** "Enter a valid email address" and "Password is required"; login API mock not called.

---

### TC-FE-LOGIN-002 · Wrong credentials → "Invalid email or password" ⭐
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock rejects with 401 `INVALID_CREDENTIALS`; submit valid-looking form.
**Expected:** `role="alert"` with "Invalid email or password"; password field cleared and focused; no redirect.

---

### TC-FE-LOGIN-003 · Success stores user and redirects to dashboard
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock resolves `{ user }`; submit.
**Expected:** auth store `status = "authenticated"`, `user` set; `router.replace('/dashboard')`.

---

### TC-FE-LOGIN-004 · Redirects to safe `next` param
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Test data:** `?next=/profile` → `/profile`; `?next=https://evil.com` → `/dashboard`; `?next=//evil.com` → `/dashboard`.
**Expected:** as listed (open-redirect blocked).

---

### TC-FE-LOGIN-005 · Loading state
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock pending; submit.
**Expected:** button disabled, text "Logging in…"; second click does not call API again.

---

### TC-FE-LOGIN-006 · Contextual alerts from query params
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Test data:** `?registered=1`, `?expired=1`.
**Expected:** "Account created. Please log in." / "Your session has expired. Please log in again."

---

### TC-FE-LOGIN-007 · No tokens or user data in browser storage
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in in the browser; open DevTools → Application.
**Expected:** Local Storage and Session Storage have no auth data; Cookies show `access_token`, `refresh_token`, `has_session` all marked **HttpOnly**; `document.cookie` in console does not show them.

---

### TC-FE-LOGIN-008 · End-to-end login in the browser
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in with a registered user; then with a wrong password.
**Expected:** success → `/dashboard` greeting the user by name; failure → "Invalid email or password".
