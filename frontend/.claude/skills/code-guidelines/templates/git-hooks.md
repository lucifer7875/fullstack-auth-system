# Git hooks — Husky 9 + lint-staged

Source: user (§3, 2026-11-27). Tools are exact-pinned devDependencies in `frontend/package.json`: `husky`,
`lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`, `secretlint`,
`@secretlint/secretlint-rule-preset-recommend`.

## Install
- `npm install` in `frontend/` runs `"prepare": "cd .. && husky frontend/.husky"` → sets `core.hooksPath` to
  `frontend/.husky/_` for the whole repo (git root is the parent folder).
- Hooks run from the git root, so every hook does `cd frontend` before npm commands.
- Commit `frontend/.husky/` (not `frontend/.husky/_`, Husky ignores it itself).

## pre-commit — `frontend/.husky/pre-commit` (staged files only)
| Step | Command | Blocks on |
| --- | --- | --- |
| 1 | `git diff --cached --name-only` grep | any staged `.env*` except `.env.example` / `.env.test.example` (whole repo) |
| 2 | `node .claude/scripts/check-git-names.mjs branch` | branch not matching `{type}/{slug}/{slug}` (`main` exempt) |
| 3 | `npx lint-staged` → `secretlint` on every staged frontend file | secrets (`.secretlintrc.json`) |
| 4 | lint-staged → `eslint --max-warnings=0 --no-warn-ignored` on `*.{js,mjs,jsx,ts,tsx}` | lint errors or warnings |
| 5 | lint-staged → `prettier --write` on code + `*.{json,css,yml,yaml}` | — (formats, re-stages) |

## commit-msg — `frontend/.husky/commit-msg`
- `npx --no -- commitlint --edit "../$1"` → Conventional Commits (`commitlint.config.mjs`). No ticket check (`ticketPattern: null`).

## pre-push — `frontend/.husky/pre-push`
| Step | Command |
| --- | --- |
| 1 | block push when the current branch is `main` or `master` |
| 2 | `npm run typecheck` |
| 3 | `npm test` |
| 4 | `npm audit --audit-level=high` (baseline: 18 moderate, 0 high → passes) |
- `next build` is not run (slow, needs `BACKEND_URL`); CI runs it (`TODO: confirm` — no CI config exists yet).

## Scope
- lint-staged and secretlint cover files under `frontend/` only; the `.env` block covers the whole repo.
  `core.hooksPath` is repo-wide: backend hooks must be added to these same files.

## Best-practice rules for the agent
- [ ] **Never use `--no-verify`** to bypass hooks, and never suggest it. If a hook fails, fix the cause.
- [ ] **If a secret was ever committed, rotating it is mandatory.** Removing it from the file is not enough; it's still in git history.
- [ ] **CI must run the same checks** (lint, secret scan, typecheck, tests, audit), because hooks can be skipped locally and don't run on GitHub web edits.
- [ ] Keep pre-commit fast, put slow checks in pre-push, and put the slowest (full scans, e2e) in CI.
- [ ] Hooks must work on all OSes the team uses (avoid bash-only syntax if Windows devs don't use Git Bash/WSL).
- [ ] When a hook blocks something that reveals a real security problem, record it in the review report's P1–P4 findings.

## Verify (no commit needed)
```bash
cd frontend
printf 'GITHUB_TOKEN=ghp_%s\n' "$(head -c 200 /dev/urandom | tr -dc 'A-Za-z0-9' | head -c 36)" > test-secret.txt
npx secretlint test-secret.txt   # ✅ expected: exit 1, "found GitHub Token"
rm test-secret.txt
node .claude/scripts/check-git-names.mjs branch; echo $?   # 0 on feature/hr/setup-project
echo "Initial commit" | npx commitlint                     # ✅ expected: type-empty error
```
- Note: AWS's documented sample key `AKIAIOSFODNN7EXAMPLE` is not flagged by secretlint; test with a realistic token.
- Real check: stage `test-secret.txt`, run `git commit -m "test: secret check"` → blocked; then
  `git restore --staged test-secret.txt && rm test-secret.txt`.
