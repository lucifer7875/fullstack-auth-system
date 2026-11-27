# Login Rate Limiting — OPTIONAL (Bonus)

**Priority:** Optional
**PDF reference:** Bonus #3 — "Protect the login endpoint against brute force — limit failed attempts per IP or email."

---

## 1. Overview
Two complementary protections:
1. **`@nestjs/throttler`** — general request throttling per IP on sensitive public endpoints.
2. **Failed-login limiter** in `AuthModule` — counts **failed** login attempts keyed by **IP + email**, so a correct password does not consume attempts and one attacker cannot spray many accounts or brute-force one.

## 2. Functional requirements
1. `ThrottlerModule` configured globally; `ThrottlerGuard` applied with `@Throttle()` on:
   - `POST /api/auth/login` — 20 requests / 15 min / IP (any outcome);
   - `register`, `forgot-password`, `resend-verification` — 10 / hour / IP.
2. Failed-login limiter (`LoginAttemptsService`):
   - key `${ip}:${normalisedEmail}`; **5 failed attempts per 15 minutes** (env: `LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_MINUTES`);
   - checked **before** password verification; incremented on failure; reset on success.
3. When exceeded → `429 TOO_MANY_REQUESTS` with a `Retry-After` header.
4. Storage: in-memory (fine for a single monolith instance). README notes that multiple instances would need a shared store (e.g. Redis) — not built.
5. Behind a proxy, enable `trust proxy` so the client IP is correct.

## 3. Error response
```json
{ "success": false, "error": { "code": "TOO_MANY_REQUESTS", "message": "Too many failed login attempts. Please try again in 15 minutes." } }
```

## 4. Acceptance criteria
- [ ] 5 wrong passwords → 6th attempt returns 429 even with the correct password.
- [ ] Successful login before the limit resets the counter.
- [ ] Another email from the same IP is still allowed (until the IP-wide throttle).
- [ ] E2E test covers the 429 case.
