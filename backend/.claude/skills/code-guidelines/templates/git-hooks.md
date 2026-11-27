# Git hooks (auth-backend)

Tool: Husky 9.1.7 + lint-staged 17.6.2 (pinned exact). Git root is `fullstack-auth-system/`, so `package.json` has `"prepare": "cd .. && husky backend/.husky"` (sets `core.hooksPath = backend/.husky/_`) and every hook starts with `cd backend`. Git allows one hooks path per repo — a future `frontend/` hook setup must be merged into these files.

## pre-commit — `backend/.husky/pre-commit` (staged files only, fast)
1. Blocks any staged `.env*` file except `.env.example` / `.env.test.example`.
2. Branch name check: `node .claude/scripts/check-git-names.mjs branch` (pattern in `.claude/review-config.json`).
3. `npx lint-staged` (config in `package.json`):
| Glob | Commands |
| --- | --- |
| `*` | `secretlint` (`.secretlintrc.json` → `@secretlint/secretlint-rule-preset-recommend`) |
| `*.ts` | `eslint --max-warnings=0` → `prettier --write` |
| `*.{json,yml,yaml,js,mjs,cjs}` | `prettier --write --ignore-unknown` |

## commit-msg — `backend/.husky/commit-msg`
- `npx --no -- commitlint --edit "$msg"` (`commitlint.config.cjs` → `@commitlint/config-conventional`).
- `node .claude/scripts/check-git-names.mjs commit "$msg"` (ticket check — off while `ticketPattern` is `null`).

## pre-push — `backend/.husky/pre-push`
1. Blocks pushes from `main` / `master`.
2. `npm run typecheck` → `npm test` (unit) → `npm audit --audit-level=high`.
- E2E tests are not in pre-push (they need the PostgreSQL test DB); run `npm run test:e2e` before opening a PR.

## Verify after a fresh clone
```bash
cd backend && npm install                 # runs "prepare" → installs hooks
git config core.hooksPath                 # → backend/.husky/_
```
Secret scan check (no commit): put a random 40-char value after `AWS_SECRET_ACCESS_KEY=` in `test-secret.txt` → `npx secretlint test-secret.txt` must exit 1 → `rm test-secret.txt`. AWS's documented sample key ID `AKIAIOSFODNN7EXAMPLE` alone is NOT flagged by the preset (verified 2026-11-27).

## 5. Best-practice rules for the agent
- [ ] **Never use `--no-verify`** to bypass hooks, and never suggest it. If a hook fails, fix the cause.
- [ ] **If a secret was ever committed, rotating it is mandatory.** Removing it from the file is not enough; it's still in git history.
- [ ] **CI must run the same checks** (lint, secret scan, typecheck, tests, audit), because hooks can be skipped locally and don't run on GitHub web edits.
- [ ] Keep pre-commit fast, put slow checks in pre-push, and put the slowest (full scans, e2e) in CI.
- [ ] Hooks must work on all OSes the team uses (avoid bash-only syntax if Windows devs don't use Git Bash/WSL).
- [ ] When a hook blocks something that reveals a real security problem, record it in the review report's P1–P4 findings.

No CI pipeline exists yet (`requirement/code-quality-setup.md` §5: "nice to have") → `TODO: confirm`.

## When a hook fails
| Message | Fix |
| --- | --- |
| `.env file staged` | `git restore --staged <file>` |
| secretlint error | remove the secret, load it from env; rotate it if it was ever pushed |
| eslint error | `npx eslint --fix <file>`, then fix by hand (`lint.md`) |
| commitlint `subject-empty` / `type-empty` | rewrite header as `<type>(<scope>): <summary>` |
| `Branch "…" does not match` | `git branch -m <type>/<initials>/<topic>` |
| `Direct push to main` | push a branch, open a PR |
| `npm audit` high | `npm audit` → upgrade the package (`--save-exact`) |
