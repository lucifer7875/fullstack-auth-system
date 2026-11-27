# Security (auth-backend)

Every change also runs `security-checklist.md` sections B + C1 + C5 (section A only for cookie / CSRF / redirect concerns). Source legend as in `nestjs-standards.md`.

## Validation
- Inputs enter only through DTOs validated by the global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) → 422 `VALIDATION_ERROR` via `validationExceptionFactory`. (`code`: `app.setup.ts`)
  ✅ `@Body() dto: RegisterDto` ❌ `@Body() body: Record<string, unknown>`
- Every string field has a max length; password 8–72 chars (bcrypt 72-byte limit). (`req`: user-registration.md)
  ✅ `@Length(8, 72) password: string;` ❌ `@IsString() password: string;`
- Unknown fields (e.g. `role`) → 422; never copy a DTO into an entity with spread. (`req`)
  ❌ `this.users.create({ ...dto })` ✅ `this.users.create({ name: dto.name, email: dto.email, passwordHash })`

## Secrets + env
- Secrets only from env, validated at startup by `EnvironmentVariables`; placeholder values are rejected. (`code`)
  ✅ `@Matches(/^(?!change_me)/, { message: 'JWT_ACCESS_SECRET still has the placeholder value…' })`
- Never echo env values in errors or logs. (`code`: `validateSync(env, { validationError: { target: false, value: false } })`)
- `.env`, `.env.test` are git-ignored; only `.env.example`, `.env.test.example` are committed with placeholders. Hooks block staged `.env*` files (`git-hooks.md`).
- Test DB name must end in `_test` (enforced in `validateEnv`). (`code`)

## Authentication + authorization
- Global `JwtAuthGuard` as `APP_GUARD`; public routes opt out with `@Public()`. (`req`: auth-guard.md)
  ❌ adding `@UseGuards(JwtAuthGuard)` per route instead of the global guard
- JWT verify forces `algorithms: ['HS256']` and checks expiry; expired → 401 `TOKEN_EXPIRED`, other failures → 401 `INVALID_TOKEN`. (`req`: STACK.md, api-standards.md)
- Role checks use `@Roles('admin')` + `RolesGuard` reading the role from the DB-backed user, never from the request body. (`req`: bonus-role-based-access.md)
- Resource access is scoped to `request.user.id`; `/api/users/me` never takes a user id parameter. (`req`: user-profile.md)

## Passwords + tokens
- Hash passwords with bcrypt, cost = `BCRYPT_ROUNDS` (default 12, min 4, max 15 in `env.validation.ts`). (`code` + `req`)
  ❌ `createHash('sha256').update(password)` for passwords
- Refresh tokens: opaque random value, stored as SHA-256 hash, rotated on every refresh, reuse → revoke all user tokens. (`req`: token-refresh.md)
- Login failure returns the same 401 `INVALID_CREDENTIALS` body for wrong password and unknown email. (`req`: user-login.md)
  ❌ `throw new NotFoundException('User not found')` in login
- Never return `passwordHash`, token hashes or raw refresh tokens in JSON. (`req`: api-standards.md §6)

## Cookies + CORS + headers
- Auth tokens travel only in `httpOnly` cookies with `secure: COOKIE_SECURE`, `sameSite`, and path scoping, set via `CookieService`. (`req`)
- CORS allows exactly `CLIENT_ORIGIN` with `credentials: true`; never `origin: true` or `*`. (`code`: `app.setup.ts`)
  ✅ `app.enableCors({ origin: clientOrigin, credentials: true });` ❌ `app.enableCors({ origin: '*', credentials: true })`
- `helmet()` stays first in `setupApp`; Swagger is served only when `NODE_ENV !== production`. (`code`: `main.ts`)

## Rate limiting
- Login, register, refresh, forgot-password, resend-verification are rate limited (`@nestjs/throttler` + failed-login counter keyed by IP + email; `LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_MINUTES`) → 429 `TOO_MANY_REQUESTS`. (`req`: bonus-rate-limiting.md)

## Database
- TypeORM repository / QueryBuilder with parameters only. (`req`)
  ✅ `.where('user.email = :email', { email })` ❌ ``.where(`user.email = '${email}'`)``
- `query()` / `createQueryBuilder().where()` with template strings, `orderBy(userInput)` → allowlist map (`security-checklist.md` › C1).

## Errors
- 5xx → generic `Internal server error`, full stack only in the server log (`AllExceptionsFilter`). See `error-handling.md`.

## Dependencies
- Audit: `npm audit --audit-level=high` (pre-push). Baseline 2026-11-27: 18 moderate, 0 high/critical.
- Add packages only with `--save-exact`; commit `package-lock.json` in the same change.

## OWASP Top 10 map
| OWASP | Where it is handled |
| --- | --- |
| A01 Broken access control | global guard, `@Public()`, `RolesGuard`, user-scoped queries |
| A02 Cryptographic failures | bcrypt, SHA-256 token hashes, `COOKIE_SECURE`, HS256 only |
| A03 Injection | DTO validation, parameterized TypeORM |
| A04 Insecure design | refresh rotation + reuse detection, identical login errors |
| A05 Misconfiguration | `validateEnv`, helmet, CORS allowlist, no Swagger in production |
| A06 Vulnerable components | pinned deps, `npm audit --audit-level=high` |
| A07 Auth failures | rate limiting, short access token (`JWT_ACCESS_EXPIRES_IN`) |
| A09 Logging failures | `error-handling.md` never-log list |

Full checklist: [security-checklist.md](security-checklist.md)
