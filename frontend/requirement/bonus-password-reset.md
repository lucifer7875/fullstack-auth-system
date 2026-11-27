# Password Reset Flow — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #1 — "Forgot password → email link (can be mocked/logged) → reset password page."

---

## 1. Overview
Two public pages. Email is mocked by the backend (link printed in the server log). API: see `backend/requirement/bonus-password-reset.md`.

## 2. Functional requirements
### `/forgot-password`
1. Email field (RHF + Zod); submit → `POST /api/auth/forgot-password`.
2. On 200 → always show the same neutral message: "If that email is registered, a reset link has been sent." (Dev hint: "Check the backend console for the link.")
3. 429 *(bonus rate limit)* → "Too many requests. Please try again later."

### `/reset-password?token=…`
1. Missing token in URL → show "This link is invalid or has expired" + link to `/forgot-password`.
2. Fields: **New password**, **Confirm password** (same rules as registration).
3. Submit → `POST /api/auth/reset-password { token, password }`.
4. 200 → redirect `/login?reset=1` ("Password updated. Please log in.").
5. 400 INVALID_OR_EXPIRED_TOKEN → message + link to request a new one.
6. 422 → inline field errors.

## 3. Acceptance criteria
- [ ] Full flow works end-to-end using the logged link.
- [ ] Reused / expired link shows a friendly message.
- [ ] Token is read from the URL only and never stored.
