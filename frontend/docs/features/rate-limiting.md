# Rate-limit feedback (bonus)

Updated: 2026-11-29

## Overview
Rate limiting is enforced by the backend. The frontend only communicates a `429 TOO_MANY_REQUESTS` clearly and never retries it automatically.

## Why
Spec: `requirement/bonus-rate-limiting.md`; backend: `backend/requirement/bonus-rate-limiting.md`.

## How it works
- `parseApiError` reads the `Retry-After` header (seconds); `getErrorMessage` turns it into "Too many attempts. Please try again in N minutes."; without the header the generic "Please try again later." is used.
- Login: shows "Too many failed attempts. Please try again in N minutes." (not "Invalid email or password"), disables submit and counts down (`useCountdown`).
- Forgot-password and resend-verification show the mapped message.
- `apiClient` only intercepts 401, so 429 is never retried.

## Files
- `src/lib/errors.ts`, `src/features/auth/use-countdown.ts`
- `src/features/auth/components/{LoginForm,ForgotPasswordForm,ResendVerification}.tsx`

## Testing
- `src/features/auth/components/LoginForm.test.tsx`, `PasswordResetForms.test.tsx`, `VerifyEmail.test.tsx` (TC-FE-RATE), `src/lib/errors.test.ts`, `src/lib/api-client.test.ts` (429 passthrough, no retry).

## Limitations
- `register` does not special-case 429 beyond the generic form alert.

## Changelog
- 2026-11-29: first version.
