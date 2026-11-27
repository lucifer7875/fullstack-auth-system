# Role-Based Access (Admin User List) — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #2 — "At least two roles (e.g. admin and user). Admin can see a user list page. Regular users cannot."

---

## 1. Overview
`/admin/users` page visible only to users with `role === 'admin'`. API: `GET /api/users` (see `backend/requirement/bonus-role-based-access.md`).

## 2. Functional requirements
1. Page lives under `(protected)/admin/` and is wrapped in `<RequireRole role="admin">`.
2. Non-admin user:
   - "Admin" link hidden in the nav;
   - direct URL visit → "You don't have permission to view this page" (403 view) with a link to `/dashboard`.
3. Admin sees a table: **Name, Email, Role, Verified *(if bonus #4)*, Created** — with pagination (Prev / Next, page X of Y).
4. Loading → table skeleton; empty → "No users found"; error → friendly message + Retry.
5. Backend 403 is still handled (in case the role changed since the store was hydrated) → same 403 view.
6. UI hiding is convenience only — the backend `@Roles('admin')` guard is the real enforcement.

## 3. Acceptance criteria
- [ ] Admin → sees paginated user list.
- [ ] Regular user → no nav link; direct URL shows the 403 view, no data requested or shown.
- [ ] Anonymous → redirected to login.
