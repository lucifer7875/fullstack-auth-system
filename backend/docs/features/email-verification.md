# Email verification (bonus)

Updated: 2026-11-29

## Overview
After registration a link is emailed. Unverified users can log in and see their profile, but restricted routes answer 403 `EMAIL_NOT_VERIFIED`.

## Why
Spec: `requirement/bonus-email-verification.md`.

## How it works
- Register creates a token (24 h, hash only) and emails `APP_URL/verify-email?token=…`. Token or mail failure never fails the registration.
- `verify-email`: valid token sets `email_verified_at` and burns the token; an already verified user gets 200 again; anything else is 400 `INVALID_OR_EXPIRED_TOKEN`.
- `resend-verification` (login required) invalidates old links and sends a new one; always 200.
- Restricted today: `GET /api/users` (via `EmailVerifiedGuard`). The seeded admin is already verified.

## API
| Method | Path | Auth | Status |
| --- | --- | --- | --- |
| POST | `/api/auth/verify-email` `{ token }` | public | 200 · 400 |
| POST | `/api/auth/resend-verification` | access token | 200 · 429 (10/hour/IP) |

## Files
`src/modules/auth/account-tokens.service.ts`, `entities/email-verification-token.entity.ts`, `src/modules/users/guards/email-verified.guard.ts`

## Testing
`account-tokens.service.spec.ts`, `test/account.e2e-spec.ts`.

## Changelog
- 2026-11-29: first version.
