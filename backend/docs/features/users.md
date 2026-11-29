# Users module

Updated: 2026-11-29

## Overview
Owns the `users` table and the only code that may read or write it. Exposes `UsersService` to other modules.

## Why
Auth depends on Users, never the reverse; the password hash can only be read through one method. Spec: `requirement/architecture-modular-monolith.md`.

## How it works
- `User` entity: unique lower-cased `email`, `password_hash` (`select: false`), `role` (`user` | `admin`), `email_verified_at` (null = unverified).
- `UsersService`: `create` (maps unique violation `23505` to 409 `EMAIL_ALREADY_EXISTS`), `findById`, `findByEmail`, `findByEmailWithPassword` (login only), `markEmailVerified`, `updatePassword` (optional transaction manager), `list`.
- `UserResponseDto.from()` is the single mapper: `{ id, name, email, role, emailVerified, createdAt }`.
- `EmailVerifiedGuard` reads the flag from the database, so verifying applies immediately.

## API
| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/users/me` | access token | see [user-profile](user-profile.md) |
| GET | `/api/users?page&limit` | admin + verified email | see [role-based-access](role-based-access.md) |

## Files
`src/modules/users/{users.module.ts,users.service.ts,users.controller.ts,entities/user.entity.ts,dto/,guards/email-verified.guard.ts}`

## Security
Never returns hashes; `role` cannot be set through any public endpoint.

## Testing
`users.service.spec.ts`; e2e via `test/auth.e2e-spec.ts`, `test/account.e2e-spec.ts`.

## Changelog
- 2026-11-29: first version.
