# Role-based access (bonus)

Updated: 2026-11-29

## Overview
`/admin/users` lists all users for admins only, with pagination. Regular users get a 403 view and no request is made.

## Why
Spec: `requirement/bonus-role-based-access.md`; backend: `backend/requirement/bonus-role-based-access.md`. UI hiding is convenience; the backend `@Roles('admin')` guard enforces access.

## How it works
- `<RequireRole role="admin">` reads `user.role` from the store; otherwise renders `PermissionDenied` ("You don't have permission to view this page." + link to `/dashboard`).
- `NavBar` shows the "Admin" link only for admins; the dashboard lists "Manage users" for admins.
- `AdminUsersContent` loads `GET /users?page&limit=10` through `useRemote`; table columns: Name, Email, Role, Verified, Created; Previous / Next with "Page X of Y"; loading spinner, "No users found.", error + Retry.
- Backend `403 FORBIDDEN` (role changed since login) -> same 403 view; `403 EMAIL_NOT_VERIFIED` -> "Please verify your email to access this page."

## API
| Call | Auth |
| --- | --- |
| `GET /api/users?page=1&limit=10` | access cookie + `admin` role |

## Files
- `src/app/(protected)/admin/users/page.tsx`
- `src/features/users/components/AdminUsersContent.tsx`, `src/features/auth/components/RequireRole.tsx`
- `src/components/layout/NavBar.tsx`, `src/features/auth/api.ts` (`listUsers`)

## Testing
- `src/features/users/components/UsersPages.test.tsx` (TC-FE-RBAC: user sees 403 and no request, admin paging, backend 403, unverified, retry, empty), `src/components/layout/NavBar.test.tsx` (Admin link visibility).

## Changelog
- 2026-11-29: first version.
