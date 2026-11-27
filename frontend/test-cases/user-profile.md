# Test Cases — Profile Page (Frontend)

**Requirement:** [../requirement/user-profile.md](../requirement/user-profile.md) · **Route:** `/profile`

---

### TC-FE-PROF-001 · Shows name, email and formatted creation date
**Type:** Unit (Jest + RTL) · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** `GET /users/me` mock resolves `{ name: "Jane Doe", email: "jane@example.com", createdAt: "2026-11-27T10:00:00.000Z" }`; render page.
**Expected:** "Jane Doe", "jane@example.com" and "27 November 2026" (per `Intl.DateTimeFormat` in the test locale) visible.

---

### TC-FE-PROF-002 · Loading state
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API pending.
**Expected:** skeleton / spinner visible; no "undefined" text.

---

### TC-FE-PROF-003 · Error state with retry
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** API rejects with 500; then click "Retry" with API resolving.
**Expected:** "Could not load your profile." + Retry button; after retry, profile shown.

---

### TC-FE-PROF-004 · Profile in the browser matches the database
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Log in; open `/profile`; compare with the `users` row.
**Expected:** name, email and creation date match.
