# State management (Zustand auth store)

Updated: 2026-11-29

## Overview
One Zustand store, `src/store/auth-store.ts`, holds who the user is and the auth status. It never holds tokens.

## Why
Spec: `requirement/state-management.md`. The session survives reloads because the httpOnly cookies do; the store is re-hydrated from the API.

## How it works
- State: `user: PublicUser | null`, `status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'`.
- Actions: `setUser(user)` -> `authenticated`; `clear()` -> `unauthenticated`; `bootstrap()` -> `GET /users/me` once.
- `bootstrap()` is idempotent: concurrent calls share one in-flight promise; it is a no-op when already `authenticated`; failure -> `clear()`.
- At import the store calls `registerSessionHooks` so the API client can `setUser` after a refresh and `clear` when the session is lost.

## Usage
```ts
const user = useAuthStore((state) => state.user); // select narrow slices
useAuthStore.getState().clear();                  // outside React
```

## Files
- `src/store/auth-store.ts`, `src/lib/api-client.ts` (`registerSessionHooks`)
- `src/lib/use-remote.ts` (page-level data loading; separate from the store)

## Security
- No `persist` middleware; nothing is written to `localStorage` / `sessionStorage` (asserted in the store test).

## Testing
- `src/store/auth-store.test.ts` (setUser / clear transitions, single-flight bootstrap, failure, no web storage).

## Limitations
- Only server-derived auth state lives here; form state stays in React Hook Form.

## Changelog
- 2026-11-29: first version.
