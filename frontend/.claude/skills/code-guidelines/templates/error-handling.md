# Error handling — auth-frontend (UI)

Sources: `code` · `req` = `requirement/forms-validation-ux.md`, `token-refresh.md`, `logout.md` · `docs` = Next 16
`error.md` · `proposed — confirm` (OWASP Error Handling baseline). The HTTP error body is owned by the backend and
mirrored in `src/types/api.ts`; stack-trace leaks → `security-checklist.md` section B.

## Error types
- API failures arrive as `AxiosError`; `err.response?.data` is an `ApiError` (`{ success: false, error: { code, message, details? } }`, code).
- No `err.response` → network error or timeout (`timeout: 15_000`, code).
- Narrow before reading: `axios.isAxiosError(err)`, then `instanceof Error` for everything else (docs: thrown values may not be `Error`).
  - ✅ `if (axios.isAxiosError<ApiError>(err) && err.response) return err.response.data.error.code;`
  - ❌ `(err as any).response.data.error.code`

## Throwing
- Feature `api.ts` functions do not catch; the calling hook / form handles the error (`proposed — confirm`).
- Throw `Error` instances, never strings or plain objects (ERR-4).
  - ✅ `throw new Error('bootstrap failed');`
  - ❌ `throw 'bootstrap failed';`

## Central handler
- `src/lib/errors.ts` is the one place that turns an error into a user message and field errors (ERR-5, req §3).
- The Axios response interceptor handles only 401 refresh / redirect; every other error passes through unchanged (req `token-refresh.md` §2.5).
- Render-time errors → the nearest `error.tsx`; root layout errors → `src/app/global-error.tsx` (docs).
  - ✅ `setFormError(getErrorMessage(err))`
  - ❌ `if (err.response?.status === 401) setFormError('Invalid email or password')` inside a component

## Safe user messages (req §3 — switch on `error.code`, never on `message`)
| API result | Message |
| --- | --- |
| 401 `INVALID_CREDENTIALS` | "Invalid email or password" |
| 409 `EMAIL_ALREADY_EXISTS` | "An account with this email already exists." (email field) |
| 422 `VALIDATION_ERROR` | per-field messages from `details` |
| 403 `FORBIDDEN` | "You don't have permission to do that." |
| 403 `EMAIL_NOT_VERIFIED` (bonus) | "Please verify your email to access this page." |
| 429 `TOO_MANY_REQUESTS` (bonus) | "Too many attempts. Please try again later." |
| 400 `INVALID_OR_EXPIRED_TOKEN` (bonus) | "This link is invalid or has expired." |
| 500 / unknown code / network error | "Something went wrong. Please try again." |
- Expected codes get their message; anything else gets the generic message (ERR-6). Status codes, stack traces and
  server `message` text are never rendered.

## Log levels and fields
- No logger dependency is installed; `no-console` allows only `console.warn` / `console.error` (code `eslint.config.mjs`).
- `console.error(error)` is allowed only inside `error.tsx` / `global-error.tsx` `useEffect` (docs) (ERR-7).
- Error-reporting service and structured fields: `TODO: confirm` (none chosen).

## Never log
- `password`, `confirmPassword`, `currentPassword`, `newPassword`, reset / verify `token`, cookies, `Set-Cookie`,
  Axios `err.config` (holds headers + request body), and `PublicUser` PII: `email`, `name` (ERR-3).
  - ✅ `console.error('login failed', code)`
  - ❌ `console.error(err.config)` / `console.error(values)`

## Swallowed errors and async
- A `catch` either handles the error (sets UI state, maps to a message) or rethrows; empty or log-only catch is banned (ERR-1).
  - ✅ `catch (err) { setError('root', { message: getErrorMessage(err) }); }`
  - ❌ `catch {}`
- Logout is the one documented case that continues after a failure: `finally { clear(); router.replace('/login'); }` (req `logout.md`).
- Every promise is awaited or has a `.catch`; RHF `onSubmit` handlers wrap the API call in `try/catch` (ERR-2).
  - ✅ `await login(values)` inside `try`
  - ❌ `login(values);` with no `await` / `.catch`

## UI errors
- Every route group has an `error.tsx` (`'use client'`, `{ error: unknown; retry: () => void }`) with a "Try again"
  button calling `retry()`; `src/app/global-error.tsx` exists (ERR-8, req §4).
- The fallback shows a fixed message, never `error.message`. Per-request loading / empty / error states → `ui-builder.md`.

## Rule IDs
| ID | Check | Sev |
| --- | --- | --- |
| ERR-1 | Swallowed error (empty catch, or logged and dropped) | P2 |
| ERR-2 | Unhandled async (un-awaited promise, no catch) | P2 |
| ERR-3 | Secrets / PII in logs (Never-log list) | P2 |
| ERR-4 | Throws a string / plain object instead of an `Error` | P3 |
| ERR-5 | Error → message mapping outside `src/lib/errors.ts` | P3 |
| ERR-6 | Expected code without its message, or unexpected error not shown as the generic message | P3 |
| ERR-7 | `console.*` outside error boundaries / wrong level | P4 |
| ERR-8 | Missing `error.tsx` / `global-error.tsx`, or raw error text shown | P3 |
