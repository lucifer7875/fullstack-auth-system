# Test Cases — Admin User List (Frontend) — OPTIONAL

**Requirement:** [../requirement/bonus-role-based-access.md](../requirement/bonus-role-based-access.md) · **Route:** `/admin/users`

---

### TC-FE-RBAC-001 · Admin sees the user table
**Type:** Unit (Jest + RTL) · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Store user `role = "admin"`; `GET /users` mock returns 2 users with pagination.
**Expected:** table with Name, Email, Role, Created columns and 2 rows; "Page 1 of 1".

---

### TC-FE-RBAC-002 · Regular user sees the 403 view, no data request
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Store user `role = "user"`; render `/admin/users`.
**Expected:** "You don't have permission to view this page"; `GET /users` **not** called.

---

### TC-FE-RBAC-003 · Admin nav link visibility
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Render nav for admin, then for user.
**Expected:** "Admin" link shown only for admin.

---

### TC-FE-RBAC-004 · Backend 403 handled
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Store says admin, but API returns 403 `FORBIDDEN`.
**Expected:** 403 view shown (no crash, no empty table).

---

### TC-FE-RBAC-005 · Pagination
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Mock `totalPages = 3`; click Next.
**Expected:** request with `page=2`; Prev enabled; Next disabled on page 3.

---

### TC-FE-RBAC-006 · Role separation in the browser
**Type:** Manual · **Priority:** P3 · **Automate:** No · **Status:** To Do
**Steps:** Log in as seeded admin → open `/admin/users`; log in as a normal user → type `/admin/users` in the URL bar.
**Expected:** admin sees the list; user sees the 403 view.
