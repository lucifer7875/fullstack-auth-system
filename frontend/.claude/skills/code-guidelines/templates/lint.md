# Lint, format, type-check

| Tool | Config | Commands |
| --- | --- | --- |
| ESLint 9.39 (flat) | `eslint.config.mjs`: `eslint-config-next` core-web-vitals + typescript, `eslint-config-prettier` last | `npm run lint` · `npm run lint:fix` · changed files: `npx eslint --max-warnings=0 <files>` |
| Prettier 3.10 | `.prettierrc`, `.prettierignore` (skips `*.md`, `requirement/`, `test-cases/`, `.claude/skills/`) | `npm run format` · `npm run format:check` |
| TypeScript 6.0 | `tsconfig.json`: `strict`, `noUncheckedIndexedAccess` | `npm run typecheck` |
| Build | `next build` | `npm run build` (needs `BACKEND_URL`: `cp .env.example .env.local`) |

- `npm run lint` exits 0 on warnings; the gate is `--max-warnings=0` (lint-staged and review), so a warning fails it.

## Baseline (2026-11-27)
- lint: 0 errors, 0 warnings · typecheck: 0 errors. Every change keeps both at 0.

## Key rules (effective config for `src/**/*.tsx`)
| Rule | Level | ✅ | ❌ |
| --- | --- | --- | --- |
| `eqeqeq` | error, `always` | `a === b` | `a == b` |
| `no-console` | error, allows `warn` / `error` | `console.error(err)` | `console.log(user)` |
| `@typescript-eslint/consistent-type-imports` | error, inline style | `import type { Metadata } from 'next'` | `import { Metadata } from 'next'` |
| `@typescript-eslint/no-explicit-any` | error | `error: unknown` | `error: any` |
| `@next/next/no-img-element` | warn | `<Image src={src} alt="…" />` | `<img src={src} />` |
| `react-hooks/exhaustive-deps` | warn | `useEffect(fn, [userId])` | `useEffect(fn, [])` reading `userId` |

## Limits (source: user, 2026-11-27 · set in `eslint.config.mjs`)
| Limit | ESLint rule | Value |
| --- | --- | --- |
| Cyclomatic complexity | `complexity` | 10 |
| Function length | `max-lines-per-function` (skips blank lines + comments; off in `*.test.{ts,tsx}`) | 80 |
| Nesting depth | `max-depth` | 3 |
| Parameters | `max-params` | 4 |
| File size | `max-lines` (skips blank lines + comments) | 300 |
| Unused code | `@typescript-eslint/no-unused-vars` (warn, from `eslint-config-next/typescript`) | 0 under `--max-warnings=0` |
- A violation in changed lines → `LINT-1` (P2). Violations in untouched code → Pre-existing.
- Over a limit → split the function / component; raising a limit needs the user's approval and an edit here.
  - ✅ extract `mapApiErrorToFields(details)` out of a 95-line `onSubmit`
  - ❌ `// eslint-disable-next-line max-lines-per-function` without a reason

## Disables
- Disable one rule on one line and give the reason after `--` (LINT-4 when missing).
  - ✅ `// eslint-disable-next-line max-params -- signature fixed by the Axios interceptor API`
  - ❌ `/* eslint-disable */`
- Use `// @ts-expect-error <reason>`; `// @ts-ignore` is banned.
  - ✅ `// @ts-expect-error jsdom has no matchMedia`
  - ❌ `// @ts-ignore`
