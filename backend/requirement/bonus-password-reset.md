# Password Reset Flow — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #1 — "Forgot password → email link (can be mocked/logged, no real email service required) → reset password page."

---

## 1. Overview
Two endpoints: request a reset link, then set a new password with the token from that link. Email sending is **mocked**: the link is written to the server log (behind a `MailService` interface so a real provider can be plugged in later).

## 2. Functional requirements
### 2.1 Request reset — `POST /api/auth/forgot-password`
1. Body `{ "email": "…" }`.
2. **Always** respond `200` with the same message, whether or not the email exists (prevents account enumeration).
3. If the user exists: invalidate previous unused reset tokens, create a random token (32 bytes, base64url), store its SHA-256 hash in `password_reset_tokens` with `expires_at = now + 30 min`.
4. Log: `[MOCK EMAIL] Password reset for jane@example.com: http://localhost:3000/reset-password?token=<raw>`.

### 2.2 Reset — `POST /api/auth/reset-password`
1. Body `{ "token": "…", "password": "…" }`.
2. Token must exist (by hash), be unused and unexpired → otherwise `400 INVALID_OR_EXPIRED_TOKEN`.
3. Validate new password with the same rules as registration → `422` on failure.
4. In one transaction: update `password_hash`, set `used_at`, **revoke all refresh tokens** of the user (forces logout everywhere).
5. Respond `200` "Password updated, please log in".

## 3. API responses
| Endpoint | Success | Errors |
|---|---|---|
| forgot-password | 200 `{ message: "If that email is registered, a reset link has been sent" }` | 422, 429 (bonus rate limit), 500 |
| reset-password | 200 | 400 INVALID_OR_EXPIRED_TOKEN, 422, 500 |

## 4. Acceptance criteria
- [ ] Unknown and known emails get identical 200 responses.
- [ ] Reset link appears in server log for known email.
- [ ] Token works once; second use → 400; after 30 min → 400.
- [ ] After reset, old password fails, new one works, old refresh tokens are revoked.
