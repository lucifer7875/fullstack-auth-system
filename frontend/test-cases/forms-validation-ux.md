# Test Cases — Forms, Validation & Error UX (Frontend)

**Requirement:** [../requirement/forms-validation-ux.md](../requirement/forms-validation-ux.md) · **Targets:** `lib/errors.ts`, shared form components

---

### TC-FE-FORM-001 · Error-code → message mapping
**Type:** Unit (Jest) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Call `getErrorMessage()` with each case from the requirement table (401 INVALID_CREDENTIALS, 409, 403 FORBIDDEN, 403 EMAIL_NOT_VERIFIED, 429, 400 INVALID_OR_EXPIRED_TOKEN, 500, network error, unknown code).
**Expected:** exact messages from the table; unknown / 500 / network → "Something went wrong. Please try again."

---

### TC-FE-FORM-002 · Raw server details never shown
**Type:** Unit · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Error with `message: "QueryFailedError: duplicate key…"` and status 500.
**Expected:** UI shows only the generic message.

---

### TC-FE-FORM-003 · Zod schemas mirror backend rules
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Test data:** valid user; name 1 char; password 7 chars; password without digit; 73-char password; invalid email.
**Expected:** valid passes; each invalid case fails on the correct field.

---

### TC-FE-FORM-004 · Accessibility of form fields
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Render login form with an error on email.
**Expected:** input found by label (`getByLabelText('Email')`); `aria-invalid="true"`; error text linked via `aria-describedby`; alert has `role="alert"`.

---

### TC-FE-FORM-005 · Keyboard-only usage
**Type:** Manual · **Priority:** P2 · **Automate:** No · **Status:** To Do
**Steps:** Use Tab / Shift+Tab / Enter only on login and register.
**Expected:** logical focus order; Enter submits; focus moves to first invalid field / alert on error.
