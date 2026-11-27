# Database Schema — PostgreSQL + TypeORM

**Priority:** Mandatory (bonus columns/tables marked Optional)
**PDF reference:** Technical Requirements → Database (PostgreSQL, migration file, users + refresh_tokens tables, ORM, timestamps)

---

## 1. Overview
- Database: **PostgreSQL 18**.
- ORM: **TypeORM** via `@nestjs/typeorm` (Prisma intentionally not used — project decision; open question below).
- Schema is created **only through committed TypeORM migrations** (`npm run migration:run`). `synchronize: false` in every environment, so reviewers set it up reproducibly.
- All tables have `created_at` and `updated_at` (`TIMESTAMPTZ`, via `@CreateDateColumn` / `@UpdateDateColumn`).
- Primary keys: native `UUID` (`@PrimaryGeneratedColumn('uuid')` → `gen_random_uuid()`).
- Column naming: `snake_case` in DB, `camelCase` in entities (explicit `name:` on columns or a `SnakeNamingStrategy`).

## 2. Table: `users` — owned by `UsersModule` (Mandatory)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | not guessable / enumerable |
| name | VARCHAR(100) | NOT NULL | |
| email | VARCHAR(255) | NOT NULL, **UNIQUE** | stored lower-cased |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt hash; entity column `select: false` so it is never loaded by accident |
| role | ENUM `users_role_enum` ('user','admin') | NOT NULL, default `'user'` | *Optional — bonus RBAC* |
| email_verified_at | TIMESTAMPTZ | NULL | *Optional — bonus email verification* (NULL = unverified) |
| created_at | TIMESTAMPTZ | NOT NULL, default `now()` | |
| updated_at | TIMESTAMPTZ | NOT NULL, default `now()` | |

## 3. Table: `refresh_tokens` — owned by `AuthModule` (Mandatory)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| id | UUID | PK | |
| user_id | UUID | NOT NULL, FK → users.id ON DELETE CASCADE, INDEX | |
| token_hash | CHAR(64) | NOT NULL, **UNIQUE** | SHA-256 hex of the raw token — raw token never stored |
| expires_at | TIMESTAMPTZ | NOT NULL | now + 7 days |
| revoked_at | TIMESTAMPTZ | NULL | set on logout / rotation |
| replaced_by_id | UUID | NULL | token issued during rotation (reuse detection) |
| user_agent | VARCHAR(255) | NULL | audit only |
| ip_address | INET | NULL | audit only |
| created_at | TIMESTAMPTZ | NOT NULL | |
| updated_at | TIMESTAMPTZ | NOT NULL | |

A token is **valid** only if: hash matches AND `revoked_at IS NULL` AND `expires_at > now()`.

## 4. Optional tables (bonus) — owned by `AuthModule`
**`password_reset_tokens`** and **`email_verification_tokens`** — same structure:

| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → users.id CASCADE | |
| token_hash | CHAR(64) UNIQUE | SHA-256 of the emailed token |
| expires_at | TIMESTAMPTZ | reset: 30 min, verify: 24 h |
| used_at | TIMESTAMPTZ NULL | single use |
| created_at / updated_at | TIMESTAMPTZ | |

## 5. Relations & module ownership
- `RefreshToken` has `@ManyToOne(() => User, { onDelete: 'CASCADE' })`. The relation is defined only on the Auth side (no back-reference on `User`) so `UsersModule` stays independent of `AuthModule`.
- Login loads the hash explicitly: `UsersService.findByEmailWithPassword()` uses `.addSelect('user.passwordHash')`.

## 6. Migrations & seeds
- `src/database/data-source.ts` exports a `DataSource` used by the TypeORM CLI.
- Scripts: `migration:generate`, `migration:run`, `migration:revert`, `seed` (bonus).
- One initial migration creates `users` + `refresh_tokens`; bonus tables in a separate migration.
- Optional seed: one admin user from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` env vars — never hard-coded.
- Tests use a separate database selected by `.env.test` (`DB_NAME=auth_db_test`). The app refuses to start under `NODE_ENV=test` unless `DB_NAME` ends in `_test`, so a test run can never touch real data. Migrate it with `NODE_ENV=test npm run migration:run`.

## 7. Acceptance criteria
- [ ] Fresh PostgreSQL + `npm run migration:run` creates all tables with no manual SQL.
- [ ] `migration:revert` cleanly reverses (including the enum type).
- [ ] Duplicate email insert fails at DB level (unique index), mapped to 409.
- [ ] Deleting a user cascades to their tokens.
- [ ] No column stores a plain password or raw token; `passwordHash` never appears in a default query.

## 8. Open questions
- **ORM:** TypeORM chosen because Prisma was excluded earlier. The PDF suggests Prisma for Nest.js — switch to Prisma? (Only this file, `STACK.md` and the migration scripts would change.)
