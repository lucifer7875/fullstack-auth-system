# Email Verification — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #4 — "After registration, user receives a verification link (can be mocked). Unverified accounts have limited access."

---

## 1. Overview
After registration a verification token is created and the link is **emailed over SMTP** (the PDF allowed mocking; real mail is sent via the `SMTP_*` env vars). Until verified, the user can log in and see their profile, but restricted endpoints return `403 EMAIL_NOT_VERIFIED`.

## 2. Functional requirements
1. On register: create token (32 random bytes, base64url), store SHA-256 hash in `email_verification_tokens`, `expires_at = now + 24 h`.
2. Email the link `http://localhost:3000/verify-email?token=<raw>` (the raw token is never logged).
3. `POST /api/auth/verify-email` body `{ "token": "…" }`:
   - valid, unused, unexpired → set `users.email_verified_at = now`, `used_at = now`, respond 200;
   - otherwise → `400 INVALID_OR_EXPIRED_TOKEN`;
   - already verified → 200 (idempotent).
4. `POST /api/auth/resend-verification` (authenticated): invalidates old tokens and issues a new one; 200 always (rate limited — bonus #3).
5. **Limited access definition** (proposed):
   | Allowed while unverified | Blocked (403 EMAIL_NOT_VERIFIED) |
   |---|---|
   | login, refresh, logout, `GET /users/me`, resend-verification | `GET /api/users` (admin list) and any future feature endpoints |
6. `emailVerified: boolean` is included in every user payload so the frontend can show a banner.

## 3. Acceptance criteria
- [ ] Registration logs a verification link.
- [ ] Link verifies once; expired/used token → 400.
- [ ] Unverified user gets 403 EMAIL_NOT_VERIFIED on restricted endpoints, 200 on `/users/me`.
- [ ] Seeded admin is created already verified.

## 4. Open questions
- Which pages/features should be "limited" for unverified users on the frontend? (Proposed: dashboard shows a banner; admin page blocked.)
