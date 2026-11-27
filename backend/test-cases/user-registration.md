# Test Cases — User Registration (Backend)

**Requirement:** [../requirement/user-registration.md](../requirement/user-registration.md) · **Endpoint:** `POST /api/auth/register`

---

### TC-BE-REG-001 · Register with valid data stores a hashed password
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Requirement:** §3.1–3.6
**Preconditions:** No user with `jane@example.com`.
**Steps:**
1. POST `{ "name": "Jane Doe", "email": "jane@example.com", "password": "Str0ng!Pass" }`.
2. Query `users` table for the email (select `password_hash`).

**Expected:**
- 201, `success: true`, `data.user` has `id`, `name`, `email`, `role: "user"`, `createdAt`.
- Response body contains **no** `password` / `passwordHash` key.
- DB `password_hash` ≠ `"Str0ng!Pass"` and starts with `$2b$`; `bcrypt.compare` with the plain password returns true.

---

### TC-BE-REG-002 · Duplicate email (different letter case) is rejected
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Requirement:** §3.2–3.3
**Preconditions:** `jane@example.com` already registered.
**Steps:** POST register with `"email": "JANE@Example.com"`.
**Expected:** 409, `error.code = "EMAIL_ALREADY_EXISTS"`; still exactly one user row for that email.

---

### TC-BE-REG-003 · Invalid email format
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST with `"email": "not-an-email"`.
**Expected:** 422, `error.code = "VALIDATION_ERROR"`, `details` contains `{ field: "email" }`. No user created.

---

### TC-BE-REG-004 · Weak password rejected
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Test data:** `"short1A"` (7 chars), `"alllowercase1"`, `"NoDigitsHere"`.
**Steps:** POST register once per password.
**Expected:** each → 422 with a `details` entry for `password`.

---

### TC-BE-REG-005 · Multiple invalid fields reported together
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST `{ "name": "", "email": "x", "password": "1" }`.
**Expected:** 422; `details` has entries for **name, email and password** (all at once, not first-error-only).

---

### TC-BE-REG-006 · Extra field `role` cannot be mass-assigned
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** POST valid body + `"role": "admin"`.
**Expected:** 422 (non-whitelisted property); no user created.

---

### TC-BE-REG-007 · Password longer than 72 characters
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** POST with a 73-char valid-complexity password.
**Expected:** 422 on `password` (bcrypt 72-byte limit enforced).

---

### TC-BE-REG-008 · Email stored normalised (trimmed, lower-case)
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** POST with `"email": "  Jane@Example.COM "`.
**Expected:** 201; response and DB email = `jane@example.com`.

---

### TC-BE-REG-009 · Malformed JSON body
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** POST raw body `{"name": "Jane",` with `Content-Type: application/json`.
**Expected:** 400, `error.code = "BAD_REQUEST"`, standard error shape, no stack trace.

---

### TC-BE-REG-010 · Concurrent duplicate registration
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Fire two identical register requests in parallel (`Promise.all`).
**Expected:** one 201 and one 409 (DB unique violation mapped to 409, never 500); one row in DB.
