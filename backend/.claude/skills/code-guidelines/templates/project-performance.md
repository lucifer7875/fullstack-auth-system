# Performance (auth-backend)

Source legend as in `nestjs-standards.md`. Rule IDs live in `project-code-review/templates/review-checklist.md` (PERF-1…4).

## Queries (TypeORM + PostgreSQL)
- Load relations in the same query, never inside a loop (PERF-1). `proposed — confirm`
  ✅ `this.users.find({ relations: { refreshTokens: true } })`
  ❌ `for (const u of users) { u.tokens = await this.tokens.findBy({ userId: u.id }); }`
- Select only needed columns for list endpoints; never load `passwordHash` into a list. `proposed — confirm`
  ✅ `select: { id: true, name: true, email: true, role: true, createdAt: true }`
- Every column used in a `WHERE` of a hot path has an index in its migration (PERF-2): `users.email` (unique, case-insensitive — `req`: database-schema.md), `refresh_tokens.token_hash` (unique), `refresh_tokens.user_id`.
  ❌ looking up `token_hash` without an index
- Multi-row writes that must succeed together (refresh rotation: revoke old + insert new + link `replacedById`) run in one transaction: `this.dataSource.transaction(async (manager) => { … })`. (`req`: token-refresh.md; correctness rule COR-3)
- Bulk revoke uses one `UPDATE`, not a loop of saves.
  ✅ `this.tokens.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() })`

## Large lists (PERF-4)
- Every endpoint that returns a DB collection paginates server-side with `?page&limit`; never `find()` without `take`.
  ✅ `this.users.findAndCount({ skip: (page - 1) * limit, take: limit, order: { createdAt: 'DESC' } })`
  ❌ `return this.users.find();`
- Page-size limits (default 20, max 100) are owned by `api-design.md` › Pagination and `security-checklist.md` › C5 — not restated here.

## CPU + event loop (PERF-3)
- bcrypt only async: `await bcrypt.hash(password, rounds)` / `bcrypt.compare`. ❌ `bcrypt.hashSync(...)` in a request path.
- No `readFileSync` / `execSync` in request handlers; sync I/O is allowed only at bootstrap / CLI (`data-source.ts` uses `existsSync` + `process.loadEnvFile` — CLI only). (`code`)
- `BCRYPT_ROUNDS` lower than 12 only in `.env.test` (faster tests); production stays ≥ 12.

## Connections
- One `DataSource` from `DatabaseModule`; never `new DataSource()` inside a service (the CLI `data-source.ts` is the only other instance). (`code`)
- `logging: ['error', 'warn', 'migration']` — no query logging in production (leaks values, slows I/O). (`code`: `typeorm-options.ts`)

## Caching
- No cache layer is installed (no Redis). Don't add one without a measured need and a user decision.

## Expired data
- Expired / revoked refresh tokens and used reset / verification tokens are deleted by a cleanup query or kept with an index on `expires_at`. `TODO: confirm` (no cleanup job decided)
