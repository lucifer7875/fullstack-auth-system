# Test Cases — Rate Limit Feedback (Frontend) — OPTIONAL

**Requirement:** [../requirement/bonus-rate-limiting.md](../requirement/bonus-rate-limiting.md)

---

### TC-FE-RATE-001 · 429 on login shows the rate-limit message
**Type:** Unit (Jest + RTL) · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Login API rejects 429 with header `Retry-After: 900`.
**Expected:** "Too many failed attempts. Please try again in 15 minutes." — **not** "Invalid email or password".

---

### TC-FE-RATE-002 · 429 is never auto-retried
**Type:** Unit · **Priority:** P3 · **Automate:** Yes · **Status:** To Do
**Steps:** Any request returns 429 through `api-client`.
**Expected:** request made once; no `/auth/refresh` call.

---

### TC-FE-RATE-003 · Lockout visible in the browser
**Type:** Manual · **Priority:** P3 · **Automate:** No · **Status:** To Do
**Steps:** Enter a wrong password 6 times.
**Expected:** 6th attempt shows the rate-limit message.
