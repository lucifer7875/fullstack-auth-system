# Database and migrations

Updated: 2026-11-29

## Overview
PostgreSQL through TypeORM. The schema is owned by committed migrations; `synchronize` is off everywhere.

## Why
Reproducible setup (`npm run migration:run`) and no accidental schema drift. Spec: `requirement/database-schema.md`.

## How it works
- `buildDataSourceOptions` (`src/database/typeorm-options.ts`) is shared by the app (`DatabaseModule`) and the CLI (`data-source.ts`); entities load by glob `modules/**/*.entity`.
- `SnakeNamingStrategy` maps `createdAt` to `created_at`. Keys are `gen_random_uuid()` (PostgreSQL 13+, no extension needed).
- Tables: `users`, `refresh_tokens`, `password_reset_tokens`, `email_verification_tokens`, enum `users_role_enum`. All have `created_at` / `updated_at` (`timestamptz`); token tables reference `users` with `ON DELETE CASCADE`.
- Tokens are stored only as SHA-256 hashes (`char(64)`, unique).
- Seed: `npm run seed` creates the admin from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (verified, idempotent).

## Usage
```bash
npm run migration:run        # apply        npm run migration:revert   # undo last
NODE_ENV=test npm run migration:run   # test database (DB_NAME must end in _test)
```

## Configuration
`DB_TYPE` (only `postgres`), `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `BCRYPT_ROUNDS`.

## Files
`src/database/{typeorm-options.ts,data-source.ts,database.module.ts,snake-naming.strategy.ts}`, `migrations/1764200000000-CreateUsersAndRefreshTokens.ts`, `migrations/1764300000000-CreateOneTimeTokens.ts`, `seeds/{admin-seed.ts,seed-admin.ts}`

## Security
`users.password_hash` is `select: false`. With `NODE_ENV=test` the app refuses a `DB_NAME` not ending in `_test`.

## Testing
`snake-naming.strategy.spec.ts`, `seeds/admin-seed.spec.ts`; migrations are exercised by every e2e spec.

## Limitations
Migrations were written by hand; verified against PostgreSQL 18.7 (`typeorm schema:log` reports no difference from the entities).

## Changelog
- 2026-11-29: users, refresh and one-time token tables.
