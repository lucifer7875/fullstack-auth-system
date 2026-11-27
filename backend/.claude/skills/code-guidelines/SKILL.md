---
name: code-guidelines
description: auth-backend (NestJS 12 modular monolith, TypeScript 6 strict, TypeORM 1 + PostgreSQL, Jest 30) coding standards. Use whenever writing, generating, refactoring or fixing code, tests, APIs, security code, commits or releases.
---

# auth-backend coding guidelines

Stack: NestJS 12.6 · TypeScript 6.0 strict (CommonJS) · TypeORM 1.1 + `pg` (PostgreSQL 18) · class-validator DTOs · Jest 30 + Supertest · ESLint 10 + Prettier 3 · npm.

## Docs first
1. Before ANY code change → read `docs/README.md` → open the doc(s) in `docs/features/` for the module touched → keep the change consistent with them (doc vs code mismatch → tell the user). Also read the matching `requirement/<feature>.md` + `test-cases/<feature>.md`.
2. No doc for that feature → understand it from the code.
3. After creating or enhancing functionality → ask (AskUserQuestion): "Create / update the doc for `<feature>`?" Yes → run the `/feature-docs <feature>` flow and update `docs/README.md`. No → don't ask again in this task.
4. Pure refactor / style / typo / test-only change → don't ask.

## Task → template (read ONLY what the task needs)
| Task | Read |
| --- | --- |
| Any code change | `templates/security.md` + `templates/security-checklist.md` |
| New feature / new module / new dependency | `ponytail` skill first, then `templates/nestjs-standards.md` + `templates/project-rules.md` |
| Controller, route, DTO, response shape, Swagger | `templates/api-design.md` |
| throw / catch / filter / Logger | `templates/error-handling.md` |
| Entity, migration, repository query, list endpoint | `templates/project-performance.md` + `security-checklist.md` › C1, C5 |
| Tests | `templates/testing.md` |
| Lint error, limits, disable comment | `templates/lint.md` |
| Commit, branch, release, changelog | `templates/git-release.md` |
| Git hooks failing / hook setup | `templates/git-hooks.md` |

Ponytail decides HOW MUCH code. It never removes: input validation, authz, security-checklist items, loading/empty/error states, accessibility, required tests (§5b), lint/type-check. Conflict → project rules win.

## Always after writing code
- `npx eslint <changed .ts files>` → 0 errors, 0 warnings (baseline is 0/0).
- `npm run typecheck` → 0 errors.
- `npm test` for unit specs; `npm run test:e2e` when a controller or the HTTP setup changed (needs the `_test` DB).
- Never run bare `npx jest` — Nest 12 is ESM-only; the npm scripts add `--experimental-vm-modules`.

## Non-negotiables
- Every endpoint is protected unless it carries `@Public()` (global guard, `requirement/auth-guard.md`).
- Every request body / query is a DTO class with class-validator decorators; the global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`) is never bypassed.
- Controllers return data or throw; the envelope comes only from `TransformResponseInterceptor` / `AllExceptionsFilter`.
- A module injects another module's exported service, never its `Repository<Entity>`.
- Schema changes go through a committed migration in `src/database/migrations/`; `synchronize` stays `false`.
- Every backend change adds/updates tests in the location recorded in `templates/testing.md`.
- Log with Nest `Logger`; `console.*` is a lint error.
