# CLAUDE.md — auth-frontend

@AGENTS.md

## Project
- `auth-frontend`: web client of the full stack auth system (register, login, refresh, logout, protected pages, profile).
- Frontend only, in `frontend/` of a two-app repo; the NestJS API is in `../backend` (separate `.claude/`).
- Status: all features built — register, login, transparent refresh, logout, protected routes, profile, plus the bonuses (password reset, email verification, admin user list, rate-limit feedback). Specs: `requirement/<feature>.md`; test tickets: `test-cases/`; feature docs: `docs/features/`.

## Tech stack
| Area | Choice |
| --- | --- |
| Framework | Next.js 16.4 App Router, React 19.3 |
| Language | TypeScript 6.0 (`strict`, `noUncheckedIndexedAccess`) |
| Styling | Tailwind CSS 4.3 (`@tailwindcss/postcss`) |
| State / data | Zustand 5 (no persist) · Axios 1.21 (`src/lib/api-client.ts`) |
| Forms / validation | React Hook Form 7 + Zod 4 (`@hookform/resolvers`) |
| Database | none — DB security lives in the backend repo |
| Tests | Jest 30 (`next/jest`) + React Testing Library 16 |
| Lint / format | ESLint 9 flat (`eslint-config-next`) + Prettier 3 |
| Runtime | Node ≥ 24 (`engines`), npm |

## Commands (run in `frontend/`)
| Task | Command |
| --- | --- |
| Install | `npm install` (also installs git hooks) |
| Dev | `cp .env.example .env.local` then `npm run dev` → http://localhost:3000 |
| Build | `npm run build` |
| Lint / fix | `npm run lint` · `npm run lint:fix` · gate: `npx eslint --max-warnings=0 <files>` |
| Format | `npm run format` · `npm run format:check` |
| Type-check | `npm run typecheck` |
| Test | `npm test` · `npm run test:cov` |
| Audit | `npm audit --audit-level=high` |

## Folder map
- `src/app/` routes: `(public)/{login,register,forgot-password,reset-password,verify-email}`, `(protected)/{dashboard,profile,admin/users}` behind `<AuthGuard>`, `error.tsx`, `not-found.tsx`, `page.tsx` (landing).
- `src/features/auth/` → `api.ts`, `schemas.ts`, `form-errors.ts`, `use-countdown.ts`, `components/` (forms, `AuthGuard`, `RequireRole`, `ResendVerification`, `VerifyEmailStatus`).
- `src/features/users/` → `components/` (`DashboardContent`, `ProfileContent`, `AdminUsersContent`), `format.ts`.
- `src/components/{ui,forms,layout}/` shared UI (`Button`, `Alert`, `Spinner`, `FormField`, `AuthCard`, `NavBar`, `VerifyEmailBanner`).
- `src/lib/` → `api-client.ts` (only Axios instance + single-flight refresh), `errors.ts` (code → message), `safe-redirect.ts`, `navigation.ts`, `use-remote.ts` · `src/store/auth-store.ts` · `src/types/api.ts`.
- `src/proxy.ts` route protection (Next 16 name for middleware). Tests sit beside source as `*.test.ts(x)`; helpers in `src/test-utils/`.

## Conventions
- API calls only via `src/features/<feature>/api.ts` → `apiClient`; components never import `axios` / call `fetch`.
- Browser talks only to same-origin `/api/*`; `next.config.ts` rewrites it to `BACKEND_URL`.
- Tokens are httpOnly cookies set by the backend; nothing auth-related in localStorage / sessionStorage / Zustand persist.
- Protected pages live under `src/app/(protected)/` and in `proxy.ts` `matcher`.
- `useSearchParams()` components are wrapped in `<Suspense>` by their page; data loading in components uses `useRemote` (no setState inside effects).
- `lib/api-client.ts` never imports the store: the store registers `registerSessionHooks` (avoids an import cycle).
- Map `ApiError.error.code` to a user message in `src/lib/errors.ts`; never render raw server errors.
- `@/` alias for `src/`; inline `type` imports; `===` only; no `console.log`.
- Lint limits: complexity 10 · function 80 lines · depth 3 · params 4 · file 300 lines.

## Env & secrets
- `.env.local` (git-ignored) from `.env.example`; only key: `BACKEND_URL`, read in `next.config.ts` (server only).
- Never add secrets to `NEXT_PUBLIC_*`; never commit `.env*` (pre-commit blocks it, Claude is denied reading them).

## Testing
- Colocated `<file>.test.ts(x)`; jsdom by default, `@jest-environment node` for `proxy.ts` / interceptor.
- Mock the API (`jest.mock('@/features/auth/api')`) and `next/navigation`; reset the store between tests.

## Git
- Base branch `main` (remote `origin`, GitHub). Conventional Commits (commitlint).
- Branch `{type}/{slug}/{slug}`, types `feature fix chore docs refactor test` (e.g. `feature/hr/setup-project`).
- Ticket check: off. Config: `.claude/review-config.json`.
- Hooks (Husky, `frontend/.husky/`): pre-commit `.env` block + branch name + secretlint + eslint + prettier ·
  commit-msg commitlint · pre-push main/master block + typecheck + test + audit high.

## Skills
| Skill | Use when |
| --- | --- |
| `code-guidelines` | writing / changing any code, tests, UI, commits |
| `project-code-review` | reviewing code, diffs, PRs |
| `ui-ux-pro-max` | UI design work — always `--stack nextjs` |
| `ponytail` | before writing new code: reuse first |

## Commands
- `/review-code` — P1–P4 review + issue register; `--fix-all` / `--fix <IDs>` fixes findings from the saved report.
- `/feature-docs <feature>` — create / update `docs/features/<feature>.md` and the docs index.
- `/create-skill` — regenerate this toolkit.

## Docs
- `docs/README.md` indexes every doc · feature docs `docs/features/` · review reports `docs/code-review/`
  (+ `open-issues.md` register).
- Docs first: read `docs/README.md` + the feature doc before changing code; after new / changed functionality ask
  whether to run `/feature-docs`; skip the question for refactor / style / test-only changes.

## Rules for Claude
- Read `docs/README.md` + the feature doc (or `requirement/<feature>.md`) before changing code.
- Read the `code-guidelines` skill before coding; read `node_modules/next/dist/docs/` before using a Next API.
- After changes run `npx eslint --max-warnings=0 <changed files>` + `npm run typecheck`.
- Never commit, never use `--no-verify`.
- Run `code-guidelines/templates/security-checklist.md` on every change.
- Ponytail decides HOW MUCH code. It never removes: input validation, authz, security-checklist items, loading/empty/error states, accessibility, required tests (§5b), lint/type-check. Conflict → project rules win.
