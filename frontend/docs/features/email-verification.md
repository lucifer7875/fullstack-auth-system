# Email verification (bonus)

Updated: 2026-11-29

## Overview
`/verify-email?token=...` confirms an address. Unverified users see a banner on protected pages and can resend the link; dashboard and profile stay usable ("limited access").

## Why
Spec: `requirement/bonus-email-verification.md`; backend: `backend/requirement/bonus-email-verification.md`.

## How it works
- `VerifyEmailStatus` calls `POST /auth/verify-email { token }` once (a ref guards React strict-mode double effects, since the token is single-use).
- States: "Verifying..." -> "Email verified!" (link to dashboard when logged in, else login) or the friendly "This link is invalid or has expired." (with "Resend link" when logged in).
- If the visitor is already logged in, success refetches `/users/me` so `emailVerified` becomes `true` and the banner disappears.
- `VerifyEmailBanner` (in the protected layout) shows when `user.emailVerified` is false; `ResendVerification` calls `POST /auth/resend-verification` and shows success or the mapped error (429 included).
- Pages gated by the backend answer `403 EMAIL_NOT_VERIFIED`; the admin page shows "Please verify your email to access this page."

## API
| Call | Errors handled |
| --- | --- |
| `POST /api/auth/verify-email` `{ token }` | 400 `INVALID_OR_EXPIRED_TOKEN` |
| `POST /api/auth/resend-verification` | 429 `TOO_MANY_REQUESTS` |

## Files
- `src/app/(public)/verify-email/page.tsx`
- `src/features/auth/components/{VerifyEmailStatus,ResendVerification}.tsx`, `src/components/layout/VerifyEmailBanner.tsx`

## Testing
- `src/features/auth/components/VerifyEmail.test.tsx` (TC-FE-VER: once under strict mode, store refresh, invalid link, missing token, resend, banner).

## Changelog
- 2026-11-29: first version.
