# Role-Based Access Control — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #2 — "At least two roles (e.g. admin and user). Admin can see a user list page. Regular users cannot."

---

## 1. Overview
Two roles: `user` (default on registration) and `admin`. Admins can list all users. Role is stored on `users.role` and embedded in the access JWT. Enforcement uses `RolesGuard` + `@Roles()` (see `auth-guard.md`).

## 2. Functional requirements
1. `users.role` ENUM('user','admin'), default `user` (see `database-schema.md`).
2. `RegisterDto` has no `role` property → sending `role` is rejected with 422 (`forbidNonWhitelisted`) → no self-promotion.
3. Admin accounts are created by a **seed script** (`npm run seed`) using `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` env vars (created already email-verified).
4. Access JWT payload includes `role`; refresh re-reads the role from DB, so a demotion applies within 15 min.
5. `RolesGuard` registered globally after `JwtAuthGuard`; routes declare `@Roles('admin')`.
6. Endpoint lives in `UsersModule` (`UsersController`), not in `AuthModule`.

## 3. API contract
`GET /api/users?page=1&limit=20` — `@Roles('admin')`

Success `200`:
```json
{
  "success": true,
  "message": "Users fetched",
  "data": {
    "items": [ { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "emailVerified": true, "createdAt": "…" } ],
    "pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }
  }
}
```
| Status | code | When |
|---|---|---|
| 401 | UNAUTHENTICATED | Not logged in |
| 403 | FORBIDDEN | Logged in as `user` |
| 422 | VALIDATION_ERROR | Bad `page` / `limit` (`ListUsersQueryDto`: page ≥ 1, 1 ≤ limit ≤ 100) |

## 4. Acceptance criteria
- [ ] Admin → 200 with paginated list, no password hashes.
- [ ] Regular user → 403; anonymous → 401.
- [ ] Register with `"role":"admin"` → 422, no admin created.
