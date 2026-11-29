# Auth client (login, register, logout, token refresh)

Updated: 2026-11-29

## Overview
Login, registration and logout pages plus the single Axios client that keeps the session alive. Tokens are httpOnly cookies set by the backend; client code only ever sees the user object.

## Why
Specs: `requirement/user-login.md`, `user-registration.md`, `logout.md`, `token-refresh.md`, `forms-validation-ux.md`. Cookies stay first-party because Next rewrites `/api/*` to the backend, so the browser never handles a token.

## How it works
```mermaid
sequenceDiagram
  participant C as Component
  participant A as apiClient (Axios)
  participant B as Backend (/api via rewrite)
  participant S as auth-store
  C->>A: GET /users/me
  A->>B: request (cookies attached)
  B-->>A: 401 TOKEN_EXPIRED / UNAUTHENTICATED
  A->>B: POST /auth/refresh (one shared call)
  B-->>A: 200 + new cookies + user
  A->>S: onRefreshed(user) -> setUser
  A->>B: retry original request once
  B-->>C: 200 data
```
- Refresh failure -> `onSessionLost()` (store `clear`) and hard redirect to `/login?expired=1&next=<path>`; `INVALID_TOKEN` -> same without `expired=1`.
- `/auth/login`, `/auth/register`, `/auth/logout`, `/auth/refresh` are never refreshed; 429 and other errors pass through (no auto-retry).
- The store registers itself with `registerSessionHooks`, so `api-client.ts` never imports it (no cycle).

## Usage
- Login: `?next=` is accepted only as a same-origin path (`safeNextPath`), else `/dashboard`. Notices: `?registered=1`, `?expired=1`, `?reset=1`.
- Login 401 -> alert "Invalid email or password", password cleared and focused. 429 -> "Too many failed attempts. Please try again in N minutes." and the button is disabled with a countdown from `Retry-After`.
- Register: Zod rules mirror the backend; 409 -> message on the email field; 422 `details` -> matching inputs; success -> `/login?registered=1`.
- Logout (nav bar): calls `POST /auth/logout`, then always `clear()` + `router.replace('/login')`, even if the request fails.
- Error text only comes from `src/lib/errors.ts` (`getErrorMessage`); raw server text is never shown.

## Configuration
- `BACKEND_URL` (server-side, read in `next.config.ts`) - target of the `/api/*` rewrite.

## API
| Call | Used by |
| --- | --- |
| `POST /api/auth/register` | `RegisterForm` |
| `POST /api/auth/login` | `LoginForm` |
| `POST /api/auth/logout` | `NavBar` |
| `POST /api/auth/refresh` | interceptor only |

Error codes handled: `INVALID_CREDENTIALS`, `EMAIL_ALREADY_EXISTS`, `VALIDATION_ERROR`, `TOKEN_EXPIRED`, `UNAUTHENTICATED`, `INVALID_TOKEN`, `INVALID_REFRESH_TOKEN`, `TOO_MANY_REQUESTS`.

## Files
- `src/lib/api-client.ts`, `src/lib/errors.ts`, `src/lib/safe-redirect.ts`, `src/lib/navigation.ts`
- `src/features/auth/{api.ts,schemas.ts,form-errors.ts,use-countdown.ts}`
- `src/features/auth/components/{LoginForm,RegisterForm}.tsx`, `src/components/layout/NavBar.tsx`
- `src/components/{ui,forms}/` (`Button`, `Alert`, `Spinner`, `FormField`)

## Security
- No token in JS, `localStorage`, `sessionStorage` or the store; `withCredentials: true` only.
- Open-redirect guard on `?next=`; passwords use `autoComplete` `current-password` / `new-password`.

## Testing
- `src/lib/api-client.test.ts` (TC-FE-REF-001..007: refresh, single-flight, loop guard, auth paths, passthrough), `errors.test.ts`, `safe-redirect.test.ts`, `LoginForm.test.tsx` (TC-FE-LOGIN-001..006), `RegisterForm.test.tsx`, `NavBar.test.tsx`, `schemas.test.ts`.
- Manual (browser): TC-FE-LOGIN-007/008, TC-FE-REF-008.

## Limitations
- Cross-tab instant logout (`BroadcastChannel`) is not built; other tabs notice on their next API call.

## Changelog
- 2026-11-29: first version.
