# Password reset (bonus)

Updated: 2026-11-29

## Overview
A user asks for a reset link by email, then sets a new password with the token from it.

## Why
Spec: `requirement/bonus-password-reset.md`.

## How it works
- `forgot-password` always answers 200 with the same message; for a known email it invalidates earlier unused tokens, stores a new SHA-256 hash (30 min) and emails the link. The mail is not awaited, so timing does not reveal the account.
- `reset-password` runs in one transaction: lock the token row, check unused and unexpired, update the password hash, mark the token used, revoke every refresh token of the user.

## API
| Method | Path | Status / ErrorCode |
| --- | --- | --- |
| POST | `/api/auth/forgot-password` `{ email }` | 200 · 422 · 429 (10/hour/IP) |
| POST | `/api/auth/reset-password` `{ token, password }` | 200 · 400 INVALID_OR_EXPIRED_TOKEN · 422 |

## Configuration
`APP_URL`, `BCRYPT_ROUNDS`, SMTP vars (see [mail](mail.md)).

## Files
`src/modules/auth/account-tokens.service.ts`, `dto/{forgot-password.dto.ts,token.dto.ts}`, `entities/password-reset-token.entity.ts`

## Testing
`account-tokens.service.spec.ts`, `test/account.e2e-spec.ts` (TC password reset).

## Changelog
- 2026-11-29: first version.
