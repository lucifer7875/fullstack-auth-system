# Next.js 16 standards (App Router)

Sources: `code` = existing file · `req` = `requirement/<file>.md` · `docs` = `node_modules/next/dist/docs/01-app/` ·
`proposed — confirm` = no example in the code yet. Review IDs in brackets (see `review-checklist.md`).

## Server vs client components
1. Files in `src/app/` are Server Components; put `'use client'` on line 1 only of files that use hooks, event
   handlers or browser APIs (STD-2). Source: docs, req `architecture-app-router.md`.
   - ✅ `src/app/page.tsx` — no directive, no hooks (code)
   - ❌ `'use client'` on top of `src/app/layout.tsx`, which uses no hooks
2. `metadata` is exported only from Server Components; page titles fill the root template (code `layout.tsx`).
   - ✅ `title: { default: 'Auth System', template: '%s · Auth System' }` (layout) · `export const metadata = { title: 'Login' }` (page)
   - ❌ `<title>Login · Auth System</title>` hard-coded in a page
3. Route files use a named default function `<Name>Page` / `<Name>Layout` (code).
   - ✅ `export default function HomePage() {`
   - ❌ `export default () => <main />`
4. `params` and `searchParams` are Promises: `await` them in Server Components; Client Components use
   `useSearchParams()` / `useParams()` (docs `page.md`). (COR-3)
   - ✅ `const { next } = await searchParams;`
   - ❌ `const next = searchParams.next;`
5. Component props are typed inline with `Readonly<{ … }>` (code `layout.tsx`).
   - ✅ `({ children }: Readonly<{ children: ReactNode }>)`
   - ❌ `(props: any)`

## Routing and protection (req `architecture-app-router.md`, `protected-routes.md`)
6. Public auth pages live in `src/app/(public)/<route>/page.tsx`; protected pages in
   `src/app/(protected)/<route>/page.tsx` (STD-7).
   - ✅ `src/app/(protected)/profile/page.tsx`
   - ❌ `src/app/profile/page.tsx`
7. Route protection lives in `src/proxy.ts` exporting `proxy` + `config.matcher`; `middleware.ts` is the pre-16
   name (docs `proxy.md`).
   - ✅ `export function proxy(request: NextRequest) {`
   - ❌ a new `src/middleware.ts`
8. `proxy.ts` checks only that the `has_session` cookie exists; it never calls the backend or decodes a token.
   - ✅ `request.cookies.has('has_session')`
   - ❌ `await fetch(\`${process.env.BACKEND_URL}/api/users/me\`)` inside `proxy`
9. `config.matcher` lists `/dashboard/:path*`, `/profile/:path*`, `/admin/:path*`, `/login`, `/register`; every new
   protected route is added to it in the same change.
10. Post-auth navigation uses `router.replace` from `next/navigation` (no history entry for the login page).
    - ✅ `router.replace(\`/login?next=${encodeURIComponent(pathname)}\`)`
    - ❌ `window.location.href = '/login'`
11. `?next=` passes through the allowlist check in `security.md › Redirects` before any navigation.

## Special files (docs `03-api-reference/03-file-conventions/`)
12. Segment errors → `error.tsx` with `'use client'` and props `{ error: unknown; retry: () => void }`; the
    "Try again" button calls `retry()`. Root-layout errors → `src/app/global-error.tsx` with its own `<html>` + `<body>`.
    - ✅ `export default function Error({ error, retry }: { error: unknown; retry: () => void })`
    - ❌ `({ error }: { error: Error })` then `<p>{error.message}</p>`
13. Segment loading UI → `loading.tsx`; unknown routes → `src/app/not-found.tsx` (req `forms-validation-ux.md` §4).

## Config and environment
14. `BACKEND_URL` is read only in `next.config.ts`; client code calls relative `/api/*` (code).
    - ✅ `baseURL: '/api'` (`src/lib/api-client.ts`)
    - ❌ `axios.get('http://localhost:4000/api/users/me')`
15. A new env var is added to `.env.example` with a comment in the same change (DOC-2); a `NEXT_PUBLIC_*` var never
    holds a secret (SEC-A11).
16. Security headers in `next.config.ts › headers()` stay: `X-Content-Type-Options`, `X-Frame-Options: DENY`,
    `Referrer-Policy`; `poweredByHeader: false` stays (code).
17. Images use `next/image` (`@next/next/no-img-element`); internal links use `next/link`.
    - ✅ `<Link href="/profile">Profile</Link>`
    - ❌ `<a href="/profile">Profile</a>`

## React 19
18. Hooks run only at the top level of components and `useXxx` hooks (`react-hooks/rules-of-hooks`).
19. Effects list every dependency (`react-hooks/exhaustive-deps`); session loading goes through the store's
    `bootstrap()`, never a page-level `useEffect` fetch of `/users/me` (req `state-management.md`).
