# Lint + type-check (auth-backend)

## Tools
| Tool | Config | Commands |
| --- | --- | --- |
| ESLint 10 (flat) + typescript-eslint 8 `recommendedTypeChecked` + `eslint-config-prettier` | `eslint.config.mjs` | `npm run lint` · `npm run lint:fix` · changed files: `npx eslint <files>` |
| Prettier 3 | `.prettierrc`, `.prettierignore` | `npm run format` · `npm run format:check` · `npx prettier --write <files>` |
| TypeScript 6 (strict, `noImplicitOverride`) | `tsconfig.json`, `tsconfig.build.json` | `npm run typecheck` (`tsc --noEmit`) · `npm run build` |

- Baseline (2026-11-27): lint 0 errors / 0 warnings · type-check 0 errors. Every change keeps both at zero.
- ESLint lints `src/**/*.ts` and `test/**/*.ts` only (type-aware, `projectService: true`).

## Key rules (all `error`)
| Rule | ❌ Example |
| --- | --- |
| `eqeqeq` | `if (status == 500)` |
| `no-console` | `console.log(user)` → use Nest `Logger` |
| `@typescript-eslint/no-explicit-any` | `(payload: any)` |
| `@typescript-eslint/no-floating-promises` | `bootstrap();` without `.catch` |
| `@typescript-eslint/no-unused-vars` (`^_` ignored) | `import { Logger } from '@nestjs/common';` unused |
| `@typescript-eslint/unbound-method` | off only in `*.spec.ts` and `test/**` |

## Limits (changed lines that break them → `LINT-1`)
| Limit | Value | Source |
| --- | --- | --- |
| Cyclomatic complexity (`complexity`) | 10 | user, `eslint.config.mjs` |
| Function length (`max-lines-per-function`, blank + comment lines skipped) | 60 | user, `eslint.config.mjs` (off in `*.spec.ts`, `test/**`) |
| Nesting depth (`max-depth`) | 3 | user, `eslint.config.mjs` |
| Parameters (`max-params`) | 4 — use an options object above that | user, `eslint.config.mjs` |
| File size (`max-lines`, blank + comment lines skipped) | 300 | user, `eslint.config.mjs` |
| Unused code (`@typescript-eslint/no-unused-vars`) | 0 | detected, `eslint.config.mjs` |
- Too many params → options object, as the repo does:
  ✅ `setupApp(app, { clientOrigin })` ❌ `setupApp(app, origin, prefix, swagger, cors, helmet)`
- No dead-code / duplication tool is installed (not requested).

## Disabling a rule
- Only on one line, only with a reason after `--`:
  ✅ `// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- supertest body is untyped`
  ❌ `/* eslint-disable */` at the top of a file
- A disable without a reason is `STD-7` (P3); a file-wide disable is `LINT-1`.

## Fix order
1. `npx eslint --fix <files>` → 2. `npx prettier --write <files>` → 3. fix the rest by hand → 4. `npm run typecheck`.
