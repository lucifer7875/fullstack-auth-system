# Test Cases — User Registration Page (Frontend)

**Requirement:** [../requirement/user-registration.md](../requirement/user-registration.md) · **Route:** `/register`

---

### TC-FE-REG-001 · Client-side validation blocks invalid submit
**Type:** Unit (Jest + RTL) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Render `RegisterForm`; click "Create account" with all fields empty.
**Expected:** inline errors for name, email, password; register API mock **not** called.

---

### TC-FE-REG-002 · Password confirmation mismatch
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Fill valid fields; confirm password = `"Different1A"`; submit.
**Expected:** "Passwords do not match" under confirm field; API not called.

---

### TC-FE-REG-003 · Duplicate email shows 409 message on email field
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock rejects with 409 `EMAIL_ALREADY_EXISTS`; submit valid form.
**Expected:** "An account with this email already exists." under the email input; password fields cleared.

---

### TC-FE-REG-004 · Server 422 details mapped to fields
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock rejects with 422 `details: [{ field: "name", message: "Name is too short" }]`.
**Expected:** "Name is too short" shown under name.

---

### TC-FE-REG-005 · Successful registration redirects to login
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock resolves 201; submit valid form.
**Expected:** `router.push('/login?registered=1')` called.

---

### TC-FE-REG-006 · Loading state prevents double submit
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock returns a pending promise; click submit twice.
**Expected:** button disabled with "Creating account…"; API called exactly once.

---

### TC-FE-REG-007 · Network / 500 error shows generic message
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API mock rejects with network error.
**Expected:** alert "Something went wrong. Please try again."; entered name/email kept.

---

### TC-FE-REG-008 · End-to-end registration in the browser
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Backend running; open `/register`; register a new user.
**Expected:** lands on `/login` with "Account created. Please log in."; DevTools → Application → Local/Session Storage empty.
