# Performance — auth-frontend

Sources: `code` · `req` = `requirement/state-management.md`, `architecture-app-router.md` · `user` = §3 answers.
Rule IDs from `review-checklist.md`.

## Rendering and re-renders
- Components select one narrow Zustand slice; never destructure the whole store (PERF-1, req §3.4).
  - ✅ `const user = useAuthStore((s) => s.user);`
  - ❌ `const { user } = useAuthStore();`
- Pass stable callbacks to memoised children only when a profiler shows a problem; React 19 needs no blanket
  `useMemo` / `useCallback`.
- Static shells stay Server Components (no JS shipped); only interactive leaves get `'use client'` (`nextjs-standards.md` rule 1).

## Bundle
- Heavy, rarely used client code (charts, editors) loads with `next/dynamic` (PERF-2) (`proposed — confirm`; none today).
  - ✅ `const UserTable = dynamic(() => import('@/features/admin/UserTable'));`
  - ❌ a static import of a large table library in `src/app/(protected)/layout.tsx`
- No new dependency for something the platform or an installed package already does (Ponytail; `security.md › Dependencies`).
- Images through `next/image` with explicit `width` / `height` (layout shift).

## Data fetching
- `GET /api/users/me` runs once per page load: `bootstrap()` shares one in-flight promise (req §3.3) (PERF-3).
  - ✅ `if (inflight) return inflight;`
  - ❌ each protected page calling `/users/me` in its own `useEffect`
- Parallel requests that hit 401 share one `/auth/refresh` (req `token-refresh.md` §2.3).
- Independent requests on one page run with `Promise.all`, not one after another.
- Request timeout stays set (`timeout: 15_000`, `src/lib/api-client.ts`).

## Large lists (threshold source: user, 2026-11-27)
- A list or table that can exceed **100 rows** uses server-side paging (`page` / `limit` query params) and, if it
  renders more than 100 rows at once, virtual scroll (PERF-4).
  - ✅ `getUsers({ page, limit: 20 })` on `/admin/users`
  - ❌ `getUsers()` returning every user, rendered with `.map`
- The maximum page size is enforced by the backend (`security-checklist.md` C5 lives in the backend repo).

## Caching
- Auth responses are per-user: no `cache: 'force-cache'`, no shared caching of `/api/users/*` (`proposed — confirm`).
- Static pages (`/`, public auth shells) stay static; don't read cookies in them, which would make them dynamic.
