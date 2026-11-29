# Password reset (bonus)

Updated: 2026-11-29

## Overview
`/forgot-password` requests a reset email; `/reset-password?token=...` sets a new password. Emails are sent by the backend over SMTP; the link points to the web app.

## Why
Spec: `requirement/bonus-password-reset.md`; backend: `backend/requirement/bonus-password-reset.md`.

## How it works
- `ForgotPasswordForm`: Zod email check -> `POST /auth/forgot-password`. Success always shows "If that email is registered, a reset link has been sent." (no account enumeration). 429 -> rate-limit message.
- `ResetPasswordForm`: reads `token` from the URL only (never stored). Missing or over-long token, or `INVALID_OR_EXPIRED_TOKEN` -> "This link is invalid or has expired." with a link to `/forgot-password`.
- New password uses the registration rules (8-72 chars, upper + lower + digit) and a confirm field; success -> `/login?reset=1` ("Password updated. Please log in.").

## API
| Call | Success | Errors handled |
| --- | --- | --- |
| `POST /api/auth/forgot-password` `{ email }` | 200 | 422, 429 |
| `POST /api/auth/reset-password` `{ token, password }` | 200 | 400 `INVALID_OR_EXPIRED_TOKEN`, 422 |

## Files
- `src/app/(public)/{forgot-password,reset-password}/page.tsx`
- `src/features/auth/components/{ForgotPasswordForm,ResetPasswordForm}.tsx`
- `src/features/auth/{api.ts,schemas.ts,form-errors.ts}`

## Security
- Token never stored or logged; neutral message for unknown emails.

## Testing
- `src/features/auth/components/PasswordResetForms.test.tsx` (TC-FE-RST: neutral message, missing token, success redirect, invalid token, password rules).

## Changelog
- 2026-11-29: first version.
