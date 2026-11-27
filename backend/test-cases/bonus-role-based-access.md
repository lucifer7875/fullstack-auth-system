# Test Cases — Role-Based Access (Backend) — OPTIONAL

**Requirement:** [../requirement/bonus-role-based-access.md](../requirement/bonus-role-based-access.md) · **Endpoint:** `GET /api/users`
**Preconditions:** admin seeded (`npm run seed`) + default user registered.

---

### TC-BE-RBAC-001 · Admin can list users
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Login as admin; GET `/api/users?page=1&limit=20`.
**Expected:** 200; `items` contains both users; `pagination.total = 2`; no `passwordHash` in any item.

---

### TC-BE-RBAC-002 · Regular user is forbidden
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Login as Jane; GET `/api/users`.
**Expected:** 403 `FORBIDDEN`.

---

### TC-BE-RBAC-003 · Anonymous is unauthenticated
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** GET `/api/users` without cookies.
**Expected:** 401 `UNAUTHENTICATED` (guard order: auth before roles).

---

### TC-BE-RBAC-004 · Cannot self-assign admin on register
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Register with `"role": "admin"`.
**Expected:** 422; no user created.

---

### TC-BE-RBAC-005 · Pagination validation
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Test data:** `page=0`, `limit=500`, `limit=abc`.
**Expected:** each → 422.

---

### TC-BE-RBAC-006 · `RolesGuard` unit behaviour
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Run guard with `@Roles('admin')` metadata and `request.user.role` = `user`, then `admin`; then with no `@Roles` metadata.
**Expected:** throws 403 / allows / allows.
