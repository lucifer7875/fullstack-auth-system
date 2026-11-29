# Auth guard and decorators

Updated: 2026-11-29

## Overview
Every route needs a valid access token unless it is marked `@Public()`.

## Why
Secure by default: a new controller is protected without extra code. Spec: `requirement/auth-guard.md`.

## How it works
- `JwtAuthGuard` (global `APP_GUARD`): skips `@Public()` routes; reads the `access_token` cookie, or `Authorization: Bearer` (Swagger / Postman); no database call.
- Errors: no token → 401 `UNAUTHENTICATED`; expired → 401 `TOKEN_EXPIRED`; anything else → 401 `INVALID_TOKEN`. Tokens must be HS256 with the expected issuer and audience, so `alg: none` is rejected.
- `RolesGuard` (global, runs after): `@Roles(UserRole.ADMIN)` mismatch → 403 `FORBIDDEN`.
- `@CurrentUser()` injects `{ id, role }`; `EmailVerifiedGuard` (per route) → 403 `EMAIL_NOT_VERIFIED`.

## Usage
```ts
@Public() @Post('login') login() {}
@Get('me') me(@CurrentUser() user: AuthUser) {}
@Roles(UserRole.ADMIN) @Get() list() {}
```

## Files
`src/modules/auth/guards/{jwt-auth.guard.ts,roles.guard.ts}`, `src/common/decorators/`, `src/modules/users/guards/email-verified.guard.ts`

## Testing
`guards/jwt-auth.guard.spec.ts`, `guards/roles.guard.spec.ts`, `token.service.spec.ts` (forged algorithms), `test/auth.e2e-spec.ts`.

## Changelog
- 2026-11-29: first version.
