# Test Cases — Code Quality & Setup (Frontend)

**Requirement:** [../requirement/code-quality.md](../requirement/code-quality.md) · Release checks, run before submission.

---

### TC-FE-SETUP-001 · Fresh clone runs by following the README
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** Clone; follow README frontend steps (env, install, dev) with backend running.
**Expected:** http://localhost:3000 loads; register → login → profile works; whole setup (backend + frontend) < 10 min.

---

### TC-FE-SETUP-002 · Lint passes
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm run lint`.
**Expected:** 0 errors.

---

### TC-FE-SETUP-003 · Type-check passes
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm run typecheck`.
**Expected:** 0 TypeScript errors.

---

### TC-FE-SETUP-004 · Tests pass
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm test`.
**Expected:** all green; includes the must-have tickets listed in [README.md](README.md).

---

### TC-FE-SETUP-005 · Production build succeeds
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm run build`.
**Expected:** build succeeds with no errors.

---

### TC-FE-SETUP-006 · No secrets in the client bundle
**Type:** Manual · **Priority:** P2 · **Automate:** No · **Status:** To Do
**Steps:** After build, search `.next/static` for `BACKEND_URL` value, `JWT`, `secret`.
**Expected:** no matches; only `.env.example` is tracked in git.
