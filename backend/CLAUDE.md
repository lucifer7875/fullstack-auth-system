# auth-backend

## Project
- REST API for the full-stack authentication system — NestJS modular monolith (backend only).
- Lives in `backend/` of the `fullstack-auth-system` repo (git root `..`); `../frontend/` is a separate Next.js app with its own `.claude/`.
- Specs: `requirement/*.md` · test tickets: `test-cases/*.md` · versions + decisions: `STACK.md`.

## Tech stack
| Layer | Choice |
| --- | --- |
| Runtime | Node `>=24` (26 LTS recommended), npm, CommonJS output |
| Framework | NestJS 12.6 (`@nestjs/core`, `platform-express`, `config`, `swagger`, `typeorm`) |
| Language | TypeScript 6.0 strict (`noImplicitOverride`) |
| DB / ORM | PostgreSQL 18 · TypeORM 1.1 + `pg`, migrations only (`synchronize: false`), `SnakeNamingStrategy` |
| Validation | class-validator + class-transformer DTOs, global `ValidationPipe` (422) |
| Security | helmet, cookie-parser, CORS = `CLIENT_ORIGIN` only, `@nestjs/jwt`, bcrypt, `@nestjs/throttler` |
| Mail | nodemailer over SMTP (`SMTP_*`, `MAIL_FROM`) |
| Tests | Jest 30 + ts-jest + Supertest |
| Lint / format | ESLint 10 flat + typescript-eslint 8 (type-checked) + Prettier 3 |

## Commands (run in `backend/`)
| Task | Command |
| --- | --- |
| Install | `npm install` (also installs git hooks via `prepare`) |
| Dev | `npm run start:dev` → http://localhost:4000/api, Swagger `/api/docs` |
| Build | `npm run build` |
| Lint / fix | `npm run lint` · `npm run lint:fix` · one file: `npx eslint <file>` |
| Format | `npm run format` · `npm run format:check` |
| Type-check | `npm run typecheck` |
| Unit tests | `npm test` (never bare `npx jest` — needs `--experimental-vm-modules`) |
| E2E tests | `npm run test:e2e` (needs `.env.test` + `auth_db_test`) |
| Coverage | `npm run test:cov` |
| Migrations | `npm run migration:generate -- src/database/migrations/<Name>` · `migration:run` · `migration:revert` |
| Seed admin | `npm run seed` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`) |
| Audit | `npm audit --audit-level=high` |

## Folder map
- `src/main.ts` bootstrap · `src/app.setup.ts` global HTTP setup (shared with e2e) · `src/app.module.ts` root.
- `src/config/` env contract (`EnvironmentVariables`) · `src/database/` TypeORM options, CLI data source, `migrations/`.
- `src/common/` constants (`ErrorCode`), decorators, filters, interceptors, interfaces, utils — no feature code.
- `src/modules/<feature>/` module, controller, service, `dto/`, `entities/`, `guards/` (`health`, `users`, `auth`, `mail`).
- `test/` e2e specs · `docs/` feature docs + review reports.

## Conventions
- Every endpoint is protected unless marked `@Public()` (global guard).
- Request bodies / queries are class-validator DTO classes; unknown fields → 422.
- Controllers return data or throw `HttpException` with `{ code: ErrorCode.X, message }`; envelopes come only from `TransformResponseInterceptor` / `AllExceptionsFilter`.
- A module uses another module's exported service, never its repository; Auth → Users only.
- Env only through `ConfigService` (`{ infer: true }`); new var → `EnvironmentVariables` + `.env.example`.
- Nest `Logger` only (`no-console` is an error); never log passwords, tokens, cookies.
- Tokens only in httpOnly cookies; never `passwordHash` / token hashes in responses.
- Dependencies pinned exact (`--save-exact`); lockfile committed.

## Env & secrets
- Variable groups: app (`PORT`, `CLIENT_ORIGIN`, `APP_URL`) · DB (`DB_TYPE`, `DB_*`) · auth (`JWT_*`, `BCRYPT_ROUNDS`, `COOKIE_SECURE`) · mail (`SMTP_*`, `MAIL_FROM`) · limits (`LOGIN_*`, `RATE_LIMIT_ENABLED`, `TRUST_PROXY`).
- `.env` / `.env.test` (git-ignored, Claude read-denied) ← templates `.env.example` / `.env.test.example`.
- Validated at startup by `validateEnv` (`src/config/env.validation.ts`); test DB name must end in `_test`.
- Never commit `.env*` files (pre-commit blocks them; secretlint scans staged files).

## Database
- PostgreSQL via TypeORM; security checklist sections C1 (SQL) + C5 apply.

## Testing
- Unit: `*.spec.ts` next to the code in `src/` · E2E: `test/<feature>.e2e-spec.ts` with `setupApp()` · helpers in `test/helpers/`.
- Every backend change adds / updates tests there — details in `code-guidelines` › `testing.md`.

## Git
- Base branch `main` (`.claude/review-config.json`); PRs via `gh pr create --base main`.
- Commits: Conventional Commits (commitlint). Branches: `{type}/{initials}/{topic}`, e.g. `feature/hr/setup-project`.
- Hooks (Husky, `backend/.husky`): pre-commit = `.env` block + branch name + secretlint + eslint/prettier on staged · commit-msg = commitlint · pre-push = no push from main/master + typecheck + unit tests + `npm audit --audit-level=high`.

## Skills
| Skill | Use |
| --- | --- |
| `code-guidelines` | whenever writing or changing code, tests, APIs, commits (incl. `api-design.md`, `error-handling.md`, `git-hooks.md`) |
| `project-code-review` | whenever reviewing code, diffs or PRs |
| `ponytail` | reuse existing code before writing new code |

## Commands
- `/review-code` — review the branch / paths / PR / full branch, save a P1–P4 report; `--fix-all` / `--fix <IDs>` fixes findings from the saved report.
- `/feature-docs <feature>` — create / update `docs/features/<feature>.md` and the docs index.
- `/create-skill` — regenerate this toolkit.

## Docs
- `docs/README.md` = index of all docs · feature docs in `docs/features/` · review reports + `open-issues.md` in `docs/code-review/`.
- Docs first: read `docs/README.md` + the feature doc before changing code; after new / changed behaviour ask to run `/feature-docs`.

## Rules for Claude
- **Read `docs/README.md` + the feature doc before changing code**; then read `code-guidelines` (only the templates the task needs).
- After changes: `npx eslint <changed files>` + `npm run typecheck` (+ `npm test`).
- Never commit, never use or suggest `--no-verify`.
- Run `security-checklist.md` (B, C1, C5) on every change.
- Ponytail decides HOW MUCH code. It never removes: input validation, authz, security-checklist items, loading/empty/error states, accessibility, required tests (§5b), lint/type-check. Conflict → project rules win.
