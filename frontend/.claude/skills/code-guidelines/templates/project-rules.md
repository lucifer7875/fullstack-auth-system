# Project rules — auth-frontend

Sources: `code` = existing file · `req` = `requirement/<file>.md` · `proposed — confirm` = no example yet.

## Folder map (code + req `architecture-app-router.md` §3)
| Path | Holds | Status |
| --- | --- | --- |
| `src/app/` | routes: `(public)/`, `(protected)/`, `layout.tsx`, `page.tsx`, `globals.css` | exists (layout, page) |
| `src/components/{ui,forms,layout}/` | shared UI: `Button`, `Input`, `Alert`, `Spinner`, `FormField` | planned |
| `src/features/<feature>/` | `schemas.ts` (Zod), `api.ts`, `use<Action>.ts` hooks | planned |
| `src/lib/api-client.ts` | the one Axios instance + refresh interceptor | exists |
| `src/lib/errors.ts` | `ApiError` code → user message | planned |
| `src/store/auth-store.ts` | Zustand auth store | planned |
| `src/types/api.ts` | `ApiSuccess<T>`, `ApiError`, `ApiErrorDetail` (+ `PublicUser`) | exists |
| `src/proxy.ts` | route protection | planned |
| `requirement/`, `test-cases/` | requirements + `TC-FE-*` tickets, hand-written | exists |

## Naming
| Thing | Rule | ✅ | ❌ |
| --- | --- | --- | --- |
| Component file | PascalCase, one component per file (req) | `components/ui/Button.tsx` | `components/ui/button.tsx` |
| Hook | `useXxx` (req) | `features/auth/useLogin.ts` | `features/auth/loginHook.ts` |
| lib / store / types file | kebab-case (code) | `lib/api-client.ts` | `lib/apiClient.ts` |
| Route folder | kebab-case (req) | `(public)/forgot-password/page.tsx` | `(public)/forgotPassword/` |
| Test file | `<file>.test.ts(x)` beside the source (code) | `lib/api-client.test.ts` | `__tests__/api.ts` |
| Interface / type | PascalCase, no `I` prefix (code) | `interface ApiError` | `interface IApiError` |

## Imports
1. Use `@/` for every import from `src/`; relative paths only inside the same folder (code `page.test.tsx`).
   - ✅ `import { apiClient } from '@/lib/api-client';`
   - ❌ `import { apiClient } from '../../lib/api-client';`
2. Type-only imports use `import type` or inline `type` (lint `consistent-type-imports`).
   - ✅ `import type { Metadata } from 'next';`
   - ❌ `import { Metadata } from 'next';`
3. Group order: external packages → `@/…` → relative → side-effect CSS last (`proposed — confirm`; `layout.tsx` shows external → CSS).
4. Named exports everywhere except Next route files (`page`, `layout`, `error`, `loading`, `not-found`), which default-export.
   - ✅ `export const apiClient = axios.create({` (code)
   - ❌ `export default axios.create({` in `src/lib/`

## Formatting
- Prettier (`.prettierrc`): single quotes, semicolons, trailing commas `all`, width 100, Tailwind classes sorted by
  `prettier-plugin-tailwindcss`. Fix with `npm run format`. Large numbers use separators: `timeout: 15_000` (code).

## API client
| Item | Rule | Source |
| --- | --- | --- |
| Client module | `apiClient` in `src/lib/api-client.ts` is the only Axios instance | code |
| Base URL | `/api`, same origin; `next.config.ts` rewrites it to `BACKEND_URL` | code |
| Auth | httpOnly cookies via `withCredentials: true`; no `Authorization` header, no token in JS | code |
| Response types | `ApiSuccess<T>` / `ApiError` from `src/types/api.ts` | code |
| Error mapping | switch on `error.code`, never on `message`, in `src/lib/errors.ts` | code comment + req `forms-validation-ux.md` §3 |
| Refresh | 401 `TOKEN_EXPIRED` / `UNAUTHENTICATED` → one shared `POST /auth/refresh`, retry once, interceptor only | req `token-refresh.md` |
| Call sites | functions in `src/features/<feature>/api.ts` only (STD-1) | req `code-quality.md` §4 |
- ✅ `export const login = (body: LoginInput) => apiClient.post<ApiSuccess<AuthData>>('/auth/login', body);` (`proposed — confirm`)
- ❌ `await axios.post('/api/auth/login', body)` inside a component

## State (req `state-management.md`)
- One store, `src/store/auth-store.ts`: `user`, `status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'`,
  `setUser`, `clear`, `bootstrap` (one in-flight promise shared by concurrent calls).
- No `persist` middleware; no token or password in the store (`security.md › Tokens`).
- Outside React (the interceptor) use `useAuthStore.getState()`; selector rule → `project-performance.md › Re-renders`.
- Form state stays in React Hook Form; page data (admin user list) stays local to the page.

## Forms (req `forms-validation-ux.md`)
- React Hook Form + `zodResolver(schema)`, `mode: 'onTouched'`; schemas in `src/features/<feature>/schemas.ts` (STD-5).
  - ✅ `useForm<LoginInput>({ resolver: zodResolver(loginSchema), mode: 'onTouched' })`
  - ❌ one `useState` per field plus hand-written checks
- 422 `details` → `setError(field, { message })`; a form-level error → one `<Alert role="alert">` above the form.
- Submit button is disabled while `isSubmitting` and shows the verb ("Logging in…"); password fields are cleared after a failed submit.

## Banned patterns
| ❌ | ✅ | Rule |
| --- | --- | --- |
| `axios` / `fetch` in a component | `features/<feature>/api.ts` → `apiClient` | STD-1 |
| `localStorage.setItem('token', …)` | httpOnly cookie set by the backend | SEC-A12 |
| `console.log(…)` | delete it; `console.warn` / `console.error` only for real faults | lint `no-console` |
| `==` / `!=` | `===` / `!==` | lint `eqeqeq` |
| `any` | a concrete type, or `unknown` + narrowing | lint `no-explicit-any` |
| commented-out code | delete it (git keeps history) | STD-9 |
| NextAuth or another auth library | the hand-written flow (STACK.md decision) | STD-8 |
| `middleware.ts` | `proxy.ts` | `nextjs-standards.md` rule 7 |
