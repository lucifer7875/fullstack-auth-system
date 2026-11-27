---
name: code-guidelines
description: auth-frontend (Next.js 16 App Router, React 19, TypeScript 6, Tailwind 4, Zustand, React Hook Form + Zod, Axios, Jest + RTL) coding standards. Use whenever writing, generating, refactoring or fixing code, UI, tests, APIs, security code, commits or releases.
---

# code-guidelines — auth-frontend

Next.js 16.4 App Router · React 19.3 · TypeScript 6 strict · Tailwind 4 · Zustand 5 · React Hook Form 7 + Zod 4 ·
Axios 1 · Jest 30 + React Testing Library. Frontend only; the NestJS API lives in `../backend`.

## Docs first
1. Before any code change, read `docs/README.md`, open the doc(s) in `docs/features/` for the feature you touch, and
   keep the change consistent with them. Doc and code disagree → tell the user.
2. No doc for that feature → read `requirement/<feature>.md` and the code instead.
3. After creating or enhancing functionality → ask (AskUserQuestion): "Create / update the doc for `<feature>`?"
   Yes → run the `/feature-docs <feature>` flow and update `docs/README.md`. No → skip, don't ask again in this task.
4. Pure refactor / style / typo / test-only change (no behaviour change) → don't ask.
5. Before using a Next.js API, read its page in `node_modules/next/dist/docs/` (Next 16 breaking changes, `AGENTS.md`).

## Task → template (read ONLY what the task needs)
| Task | Read |
| --- | --- |
| any code change | `templates/security.md` + `templates/security-checklist.md` |
| new feature / new component / new dependency | apply the `ponytail` skill first |
| page, layout, route group, `proxy.ts`, server vs client component | `templates/nextjs-standards.md` |
| folders, naming, imports, API client, store, forms | `templates/project-rules.md` |
| UI: page, component, styling, loading / empty / error state | `templates/ui-builder.md` + `templates/accessibility.md` |
| error, `error.tsx`, API error mapping, logging | `templates/error-handling.md` |
| list / table / data volume, bundle size, re-renders | `templates/project-performance.md` |
| tests | `templates/testing.md` |
| lint, type-check, limits, disables | `templates/lint.md` |
| commit / branch / release | `templates/git-release.md` |
| git hooks | `templates/git-hooks.md` |

## Always after writing code
- Run `npx eslint --max-warnings=0 <changed files>` and `npm run typecheck` → fix all errors, add no warnings
  (baseline 2026-11-27: 0 errors, 0 warnings).
- Logic changed → run `npx jest <changed or related test files>`.

## Non-negotiables
- Every API call goes through `src/features/<feature>/api.ts` → `apiClient` (`src/lib/api-client.ts`); components
  never import `axios` or call `fetch`.
- Tokens never reach JavaScript; refresh logic lives only in `src/lib/api-client.ts`; nothing auth-related goes into
  `localStorage`, `sessionStorage` or Zustand `persist`.
- Every protected page lives under `src/app/(protected)/`.
- Import from `src/` with the `@/` alias; type-only imports use `import type` or inline `type`.
- Users never see raw server errors: map `ApiError.error.code` (`src/types/api.ts`) to a message in `src/lib/errors.ts`.
- Ponytail decides HOW MUCH code. It never removes: input validation, authz, security-checklist items, loading/empty/error states, accessibility, required tests (§5b), lint/type-check. Conflict → project rules win.
