# Rate Limiting Feedback — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #3 — "Protect the login endpoint against brute force — limit failed attempts per IP or email."

---

## 1. Overview
Rate limiting is enforced by the backend (see `backend/requirement/bonus-rate-limiting.md`). The frontend's job is to **communicate it clearly**.

## 2. Functional requirements
1. On `429 TOO_MANY_REQUESTS` from login, register, forgot-password or resend-verification:
   - show alert "Too many failed attempts. Please try again in X minutes." (X derived from the `Retry-After` header if present, else the generic "later").
2. *(Nice to have)* Disable the submit button and show a countdown until `Retry-After` passes.
3. The API client must **not** auto-retry 429 responses.

## 3. Acceptance criteria
- [ ] After the 5th wrong password, the 6th attempt shows the rate-limit message, not "Invalid email or password".
- [ ] No automatic retries on 429.
