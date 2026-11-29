# Role-based access (bonus)

Updated: 2026-11-29

## Overview
Roles `user` (default) and `admin`. Admins can list all users.

## Why
Spec: `requirement/bonus-role-based-access.md`.

## How it works
- The role is a claim in the access JWT; refresh re-reads it from the database.
- `RolesGuard` enforces `@Roles(UserRole.ADMIN)`; `GET /api/users` also needs a verified email.
- Admins are created only by `npm run seed` (env `SEED_ADMIN_*`); `role` in a register body is rejected with 422.

## API
`GET /api/users?page=1&limit=20` · admin · 200 `{ items, pagination { page, limit, total, totalPages } }` · 401 · 403 FORBIDDEN / EMAIL_NOT_VERIFIED · 422 (`limit` 1–100).

## Configuration
`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.

## Files
`src/modules/auth/guards/roles.guard.ts`, `src/modules/users/{users.controller.ts,dto/list-users-query.dto.ts}`, `src/database/seeds/`

## Testing
`guards/roles.guard.spec.ts`, `seeds/admin-seed.spec.ts`, `test/account.e2e-spec.ts`.

## Changelog
- 2026-11-29: first version.
