# Test Cases — Code Quality & Setup (Backend)

**Requirement:** [../requirement/code-quality-setup.md](../requirement/code-quality-setup.md) · Mostly manual release checks, run before submission.

---

### TC-BE-SETUP-001 · Fresh clone runs by following the README in < 10 min
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** On a clean machine/folder: clone → follow README backend steps exactly (env, DBs, install, migrate, start).
**Expected:** API answers `GET /api/health` → 200 within 10 minutes; no undocumented step needed.

---

### TC-BE-SETUP-002 · Lint passes
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm run lint`.
**Expected:** 0 errors, 0 warnings treated as errors.

---

### TC-BE-SETUP-003 · Build / type-check passes
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm run build`.
**Expected:** compiles with 0 TypeScript errors.

---

### TC-BE-SETUP-004 · All automated tests pass
**Type:** Manual (CLI) · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `npm test && npm run test:e2e`.
**Expected:** all green; includes at least the 5 must-have tickets listed in [README.md](README.md).

---

### TC-BE-SETUP-005 · No secrets committed
**Type:** Manual · **Priority:** P1 · **Automate:** No · **Status:** To Do
**Steps:** `git ls-files | grep -E "\.env$"`; review `.env.example`; `git log -p | grep -i secret`.
**Expected:** only `.env.example` / `.env.test.example` tracked, containing placeholders only.

---

### TC-BE-SETUP-006 · App refuses to start with missing config
**Type:** Unit · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** Run env validation with `JWT_ACCESS_SECRET` missing, then with a 10-char secret.
**Expected:** both throw a clear validation error naming the variable.
