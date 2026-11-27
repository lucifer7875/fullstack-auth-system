# Error handling (auth-backend)

Sources: `src/common/filters/all-exceptions.filter.ts`, `src/common/constants/error-codes.ts`, `src/main.ts` → baseline (OWASP Error Handling + Logging cheat sheets) marked `proposed — confirm`. HTTP error body → `api-design.md` (API-4). Stack-trace / SQL / path leaks → `security-checklist.md` › B "Secrets & config".

## Error types
- Expected errors (4xx) = Nest built-in `HttpException` subclasses with payload `{ code: ErrorCode.X, message }`. (`code`)
  ✅ `new UnprocessableEntityException({ code: ErrorCode.VALIDATION_ERROR, message: 'Some fields are invalid', details })`
  ❌ `throw new Error('Email exists')` → becomes a 500
- Unexpected errors (5xx) = anything else; never thrown on purpose for a client mistake.
- No custom exception classes exist yet; add one only when 3+ throw sites share the same code + message. `proposed — confirm`

## Throwing
- Services throw; controllers do not catch to remap. (`req`: architecture §5)
  ❌ `try { … } catch { return res.status(409).json(…) }` in a controller
- Message = safe for an end user, never internal detail. ✅ `'Email is already registered'` ❌ `'duplicate key value violates unique constraint "UQ_users_email"'`
- Map known DB errors in the service (PostgreSQL unique violation `23505` → `ConflictException` with `EMAIL_ALREADY_EXISTS`). `proposed — confirm`

## Central handler
- `AllExceptionsFilter` (`@Catch()`, registered in `setupApp`) is the only place that writes error responses. (`code`)
- 5xx → body `INTERNAL_ERROR` / `Internal server error`; full stack logged with `METHOD url failed with status`. (`code`)
- Body-parser errors (malformed JSON, too large) arrive as plain objects with `status` 4xx and are mapped by `readClientErrorStatus`. (`code`)

## Async
- Every promise awaited / returned (`no-floating-promises`). Fire-and-forget work (mock mail) → `void promise.catch((e: unknown) => this.logger.error(...))`. (`code` rule; example `proposed — confirm`)
- Bootstrap failures → `Logger.error(..., 'Bootstrap')` + `process.exit(1)`. (`code`: `main.ts`)

## Logging
- Logger: Nest `Logger`, one per class: `private readonly logger = new Logger(<Class>.name);`. (`code`: `AllExceptionsFilter`)
- Static calls carry a context string. ✅ `Logger.log('API ready on …', 'Bootstrap')`
| Level | Use |
| --- | --- |
| `error` | 5xx, failed startup, failed background job |
| `warn` | refresh-token reuse detected, rate limit hit, config fallback |
| `log` | startup, mocked email link (dev only) |
| `debug` / `verbose` | local diagnostics, off in production |
- Structured fields in the message: method, url, status, user id (never email). `proposed — confirm`

## Never log
- Passwords, `passwordHash`, access / refresh tokens and their hashes, reset / verification tokens, `Cookie` and `Authorization` headers, `JWT_ACCESS_SECRET`, `DB_PASSWORD`, full request bodies of `/api/auth/*`, user email + name together.
  ❌ ``this.logger.log(`login ${dto.email} ${dto.password}`)`` ✅ ``this.logger.warn(`refresh token reuse for user ${userId}`)``
- Exception: mock `MailService` may log the reset / verification link only when `NODE_ENV !== 'production'`. (`req`: bonus-password-reset.md)

## Rule IDs
| ID | Check | Sev |
| --- | --- | --- |
| ERR-1 | **Swallowed error** (empty catch, or logged and dropped without handling / rethrow) | P2 |
| ERR-2 | **Unhandled async** (un-awaited promise, no `.catch`) | P2 |
| ERR-3 | **Secrets / PII in logs** (anything on the never-log list) | P2 |
| ERR-4 | Throws a Nest `HttpException` with an `ErrorCode`, not a bare string / `Error` | P3 |
| ERR-5 | Errors reach `AllExceptionsFilter`; no ad-hoc error → response mapping in a route | P3 |
| ERR-6 | Expected errors → 4xx with the recorded code; unexpected → generic 5xx message | P3 |
| ERR-7 | Nest `Logger` with the recorded level + context | P4 |
