# Test Cases — Database Schema & Migrations (Backend)

**Requirement:** [../requirement/database-schema.md](../requirement/database-schema.md)

---

### TC-BE-DB-001 · Migrations build the schema on an empty database
**Type:** Manual (also runs in e2e global setup) · **Priority:** P1 · **Automate:** Yes (global setup) · **Status:** To Do
**Steps:** `createdb auth_db_fresh` → set `DB_NAME` → `npm run migration:run`.
**Expected:** completes without errors; tables `users`, `refresh_tokens`, `migrations` exist with the documented columns and types.

---

### TC-BE-DB-002 · Migrations revert cleanly
**Type:** Manual · **Priority:** P2 · **Automate:** No · **Status:** To Do
**Steps:** After 001, run `npm run migration:revert` until no migrations remain.
**Expected:** all app tables and the `users_role_enum` type are dropped; no errors.

---

### TC-BE-DB-003 · Unique index on email enforced by the DB
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Insert two users with the same email directly via the repository (bypassing the service check).
**Expected:** second insert fails with a unique-violation error (PG code `23505`).

---

### TC-BE-DB-004 · Deleting a user cascades to refresh tokens
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Login (creates token row); delete the user.
**Expected:** user's `refresh_tokens` rows are gone.

---

### TC-BE-DB-005 · Timestamps on every table
**Type:** E2E · **Priority:** P1 · **Automate:** Yes · **Status:** To Do
**Steps:** Create a user and a token; update the user's name.
**Expected:** both rows have `created_at` and `updated_at`; user `updated_at` > `created_at` after update.

---

### TC-BE-DB-006 · `password_hash` is not loaded by default
**Type:** E2E · **Priority:** P2 · **Automate:** Yes · **Status:** To Do
**Steps:** `usersRepository.findOneBy({ email })`.
**Expected:** returned entity has `passwordHash` undefined; `findByEmailWithPassword()` returns it.
