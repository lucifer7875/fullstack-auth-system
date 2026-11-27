# API design (auth-backend)

Sources: existing code (`app.setup.ts`, `all-exceptions.filter.ts`, `health.controller.ts`) → `requirement/api-standards.md` → user (versioning) → baseline marked `proposed — confirm`. Security rules (validation, auth, IDOR, max page size) live in `security.md` / `security-checklist.md` — not repeated here.

## Paths + methods (API-1, API-2)
- Base `/api` (set once by `setGlobalPrefix(API_PREFIX)`); resources are plural, lowercase kebab-case; auth actions live under `/api/auth/<action>`.
  ✅ `GET /api/users/me` · `POST /api/auth/forgot-password` ❌ `POST /api/Auth/forgotPassword` · `GET /api/user`
- GET reads, POST creates or performs an auth action; no state change on GET.
- The endpoint list in `requirement/api-standards.md` §2 is the contract; a new endpoint updates that table.

## Status codes (API-2)
| Code | When | `error.code` |
| --- | --- | --- |
| 200 | read / action done | — |
| 201 | created (register) — `@HttpCode` default for POST is 201: set `@HttpCode(200)` on action POSTs (login, refresh, logout) | — |
| 400 | malformed JSON, missing body / refresh cookie | `BAD_REQUEST` |
| 401 | bad credentials, missing / expired / invalid token | `INVALID_CREDENTIALS`, `TOKEN_EXPIRED`, `INVALID_TOKEN`, `UNAUTHENTICATED`, `INVALID_REFRESH_TOKEN` |
| 403 | authenticated, not allowed | `FORBIDDEN`, `EMAIL_NOT_VERIFIED` |
| 404 | unknown route / resource | `NOT_FOUND` |
| 409 | duplicate | `EMAIL_ALREADY_EXISTS`, `CONFLICT` |
| 413 | body too large | `PAYLOAD_TOO_LARGE` |
| 422 | valid JSON, invalid fields | `VALIDATION_ERROR` + `details` |
| 429 | rate limit | `TOO_MANY_REQUESTS` |
| 500 | unexpected | `INTERNAL_ERROR` (generic message) |
- 400 vs 422: 400 = cannot parse / structurally wrong; 422 = parsed, values break rules.

## Response shape (API-3)
- Success: `{ success: true, message, data }` built only by `TransformResponseInterceptor`; `message` from `@ResponseMessage()`; `data: null` when the handler returns nothing.
  ✅ `return { status: 'ok', uptime, timestamp };` ❌ `return { success: true, data: user };`
- Dates are ISO 8601 UTC strings. ✅ `timestamp: new Date().toISOString()` ❌ `timestamp: Date.now()`
- JSON keys camelCase (`createdAt`); never `passwordHash` or token fields.

## Errors (API-4) — this file owns the HTTP error body
- `{ success: false, error: { code, message, details? } }` produced only by `AllExceptionsFilter`; `details: [{ field, message }]` only for 422.
- Throw Nest exceptions with `{ code: ErrorCode.X, message }`; new codes go in `src/common/constants/error-codes.ts` (public contract — frontend switches on them).
  ✅ `throw new ConflictException({ code: ErrorCode.EMAIL_ALREADY_EXISTS, message: 'Email is already registered' })`
  ❌ `throw new ConflictException('exists')` (falls back to generic `CONFLICT`)

## Pagination / filter / sort (API-5)
- Query `?page=1&limit=20` via a `List<Resource>QueryDto`: `page ≥ 1`, `1 ≤ limit ≤ 100`, defaults page 1 / limit 20. (`req`: bonus-role-based-access.md)
- Response `data: { items: [...], pagination: { page, limit, total, totalPages } }`.
- Sort / filter fields only through an allowlist enum in the DTO. `proposed — confirm`

## Versioning + deprecation (API-6, API-8)
- Unversioned `/api/<resource>` (user decision). A breaking change ships as a new route; the old route stays and sends `Deprecation` + `Sunset` headers (RFC 8594) until the frontend has moved. `proposed — confirm` for the sunset period (`TODO: confirm`).

## Breaking vs non-breaking (API-7)
- Breaking: remove / rename an endpoint, field, `ErrorCode` value or cookie name · change a field type, format or meaning · make an optional input required or reject values that were accepted · change a status code, error body, auth requirement (`@Public()` added / removed), pagination default or default sort.
- Non-breaking: new endpoint · new optional request field · new response field · new `ErrorCode` · looser validation.
- Breaking without a new route or deprecation → `API-7` (P2) + a "Notes for other teams" entry for `frontend/`.

## Contract (API-9)
- OpenAPI via `@nestjs/swagger` (CLI plugin, `introspectComments`) at `/api/docs`, JSON `/api/docs-json`.
- Every route documents: `@ApiTags`, `@ApiOperation`, request DTO with `@ApiProperty`, success response, each error status (`@ApiResponse({ status: 401, ... })`), and `@ApiCookieAuth('access_token')` for protected routes.
  ✅ `@ApiTags('Health') … @ApiOperation({ summary: 'Liveness check' })`
- `test/health.e2e-spec.ts` asserts the path appears in `/api/docs-json`; new e2e specs do the same for their routes.

## Rule IDs
| ID | Check | Sev |
| --- | --- | --- |
| API-1 | Path naming follows the recorded style | P4 |
| API-2 | Method semantics + status codes match the recorded table | P3 |
| API-3 | Response shape + date format match the recorded shape | P3 |
| API-4 | Error body uses the recorded error format | P3 |
| API-5 | List endpoints use the recorded pagination / filter / sort parameters | P3 |
| API-6 | New / changed route sits in the recorded versioning scheme | P3 |
| API-7 | **Breaking change without a new version or deprecation** | P2 |
| API-8 | Deprecated endpoint sends `Deprecation` + `Sunset` headers | P4 |
| API-9 | Contract file (OpenAPI) updated with the change | P3 |
