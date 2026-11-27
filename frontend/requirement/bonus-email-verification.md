# Email Verification — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #4 — "After registration, user receives a verification link (can be mocked). Unverified accounts have limited access."

---

## 1. Overview
The backend logs a verification link after registration. The frontend provides the `/verify-email` page and shows **limited access** for unverified users. API: see `backend/requirement/bonus-email-verification.md`.

## 2. Functional requirements
### `/verify-email?token=…`
1. On load, `POST /api/auth/verify-email { token }` (once — guard against React strict-mode double calls).
2. States: "Verifying…" → success "Email verified!" (button → dashboard / login) | error "This link is invalid or has expired" (+ "Resend link" if logged in).
3. On success, if logged in → refresh store (`bootstrap()`) so `emailVerified` becomes `true`.

### Limited access (unverified users)
1. Persistent yellow banner on protected pages: "Please verify your email. [Resend link]".
2. "Resend link" → `POST /api/auth/resend-verification` → toast "Verification link sent (check server log)"; 429 handled.
3. Admin page and any feature gated by the backend return `403 EMAIL_NOT_VERIFIED` → show "Please verify your email to access this page."
4. Dashboard and Profile remain accessible (proposed definition of "limited").

## 3. Acceptance criteria
- [ ] Logged link verifies the account and the banner disappears.
- [ ] Unverified user sees the banner and is blocked from gated pages with a clear message.
- [ ] Expired/used link shows a friendly error.
