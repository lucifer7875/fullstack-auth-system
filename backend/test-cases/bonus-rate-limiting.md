# Test Cases — Login Rate Limiting (Backend) — OPTIONAL

**Requirement:** [../requirement/bonus-rate-limiting.md](../requirement/bonus-rate-limiting.md) · **Endpoint:** `POST /api/auth/login`
**Preconditions:** default user registered; limiter store reset before each test; test env uses the documented limits (5 failures / 15 min).

---

### TC-BE-RATE-001 · 6th failed attempt is blocked
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** 5× login with wrong password; 6th with the **correct** password.
**Expected:** attempts 1–5 → 401; attempt 6 → 429 `TOO_MANY_REQUESTS` with `Retry-After` header.

---

### TC-BE-RATE-002 · Successful login resets the counter
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** 4× wrong; 1× correct; 4× wrong; 1× correct.
**Expected:** both correct logins → 200 (never 429).

---

### TC-BE-RATE-003 · Limit is per email + IP
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Exhaust the limit for Jane; then log in as a second user from the same client.
**Expected:** second user → 200.

---

### TC-BE-RATE-004 · Window expiry unlocks
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** `LoginAttemptsService` with fake timers: record 5 failures, advance 15 min + 1 s, check.
**Expected:** blocked before advance; allowed after.

---

### TC-BE-RATE-005 · Throttle on forgot-password / register
**Type:** E2E · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Call forgot-password 11× within the hour (fake / reduced limit in test config).
**Expected:** 11th → 429.
