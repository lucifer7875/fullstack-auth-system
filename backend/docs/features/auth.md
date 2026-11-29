# Authentication (register, login, refresh, logout)

Updated: 2026-11-29

## Overview
Email + password accounts. A 15-minute access JWT and a 7-day rotating refresh token, both in httpOnly cookies.

## Why
Cookies keep tokens out of browser JavaScript; the refresh token lives in the database so it can be revoked. Specs: `requirement/{user-registration,user-login,token-refresh,logout}.md`.

## How it works
```mermaid
sequenceDiagram
  Client->>AuthController: POST /auth/login
  AuthController->>AuthService: login(dto, ip)
  AuthService->>LoginAttempts: assertAllowed
  AuthService->>UsersService: findByEmailWithPassword
  AuthService->>TokenService: sign access JWT + issue refresh
  AuthController-->>Client: Set-Cookie x3 + { user }
```
- Register: bcrypt hash (`BCRYPT_ROUNDS`), 201, no auto-login, sends a verification email ([email-verification](email-verification.md)).
- Login: unknown email still runs one bcrypt compare; both failures return identical `INVALID_CREDENTIALS`.
- Refresh: in one transaction the old row is locked, revoked and linked to a new row. Replaying a rotated token revokes all the user's tokens (reuse detection); cookies are cleared on any 401.
- Logout: revokes the refresh row, clears cookies, always 200.
- Cookies: `access_token` (Lax, `/`), `refresh_token` (Strict, `/api/auth`), `has_session` (Lax, no secret); `Secure` when `COOKIE_SECURE=true`.

## Usage
```bash
curl -c jar -H 'Content-Type: application/json' -d '{"email":"jane@example.com","password":"Str0ng!Pass"}' localhost:4000/api/auth/login
curl -b jar -c jar -X POST localhost:4000/api/auth/refresh
```

## Configuration
`JWT_ACCESS_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_DAYS`, `BCRYPT_ROUNDS`, `COOKIE_SECURE`.

## API
| Method | Path | Auth | Status / ErrorCode |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | public | 201 · 409 EMAIL_ALREADY_EXISTS · 422 |
| POST | `/api/auth/login` | public | 200 · 401 INVALID_CREDENTIALS · 429 |
| POST | `/api/auth/refresh` | refresh cookie | 200 · 401 UNAUTHENTICATED / INVALID_REFRESH_TOKEN |
| POST | `/api/auth/logout` | refresh cookie | 200 |

## Files
`src/modules/auth/{auth.controller.ts,auth.service.ts,token.service.ts,cookie.service.ts,dto/,entities/refresh-token.entity.ts}`

## Security
HS256 only with `iss`/`aud` checks; refresh tokens are 64 random bytes stored as SHA-256; password rules: 8–72 bytes with upper, lower and digit; `role` in the body gives 422.

## Testing
`auth.service.spec.ts`, `token.service.spec.ts`, `cookie.service.spec.ts`, `test/auth.e2e-spec.ts`.

## Limitations
An issued access token stays valid until it expires (stateless by design); no `logout-all`.

## Changelog
- 2026-11-29: first version.
