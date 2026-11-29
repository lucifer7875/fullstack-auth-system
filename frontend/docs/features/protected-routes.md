# Protected routes

Updated: 2026-11-29

## Overview
Two layers keep anonymous visitors out of `/dashboard`, `/profile` and `/admin/*`: `src/proxy.ts` (before render) and `<AuthGuard>` in `(protected)/layout.tsx` (after render, confirmed with the backend).

## Why
Spec: `requirement/protected-routes.md`. The backend is the real authority; both layers are UX and defence in depth.

## How it works
1. `proxy.ts` checks only that the `has_session` cookie exists. It never calls the backend or decodes a token.
   - Protected path without the cookie -> redirect `/login?next=<path+query>`.
   - `/login` or `/register` with the cookie -> redirect `/dashboard`.
2. `(protected)/layout.tsx` wraps every child in `<AuthGuard>`, `<NavBar>` and `<VerifyEmailBanner>`.
3. `<AuthGuard>`: status `idle` -> `bootstrap()`; not authenticated -> spinner (no protected content flashes); `unauthenticated` -> `router.replace('/login?next=<pathname>')`; `authenticated` -> children.

## Usage
- New protected page: put it under `src/app/(protected)/` and add its path to `config.matcher` in `proxy.ts`.
- After login the user returns to `?next=` (validated by `safeNextPath`).

## Configuration
- None (cookie name `has_session` is a constant in `proxy.ts`).

## Files
- `src/proxy.ts`
- `src/app/(protected)/layout.tsx`, `src/app/(protected)/loading.tsx`
- `src/features/auth/components/AuthGuard.tsx`, `RequireRole.tsx`

## Security
- A forged `has_session` cookie only gets past the proxy; the guard's `GET /users/me` and the backend guards still reject it.

## Testing
- `src/proxy.test.ts` (TC-FE-ROUTE-001..003), `src/features/auth/components/AuthGuard.test.tsx` (TC-FE-ROUTE-004..006).
- Manual (browser): TC-FE-ROUTE-007/008.

## Limitations
- `proxy.ts` matcher is a hand-kept list; new protected sections must be added to it.

## Changelog
- 2026-11-29: first version.
