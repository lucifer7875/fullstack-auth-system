# Git and release — auth-frontend

Sources: `user` (§3 answers, 2026-11-27) · `detected` = `git` output · config = `.claude/review-config.json`.
The git root is `fullstack-auth-system/` (frontend + backend in one repo); hooks → `git-hooks.md`.

## Commits (Conventional Commits — user · enforced by commitlint, `commitlint.config.mjs`)
- Header: `<type>(<optional scope>): <imperative summary>`, lower-case type, no trailing period, ≤ 100 chars
  (`@commitlint/config-conventional`).
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; use `fix:` for
  security fixes and say "security" in the summary.
- Scope convention (`fe`, `auth`, feature name…): `TODO: confirm`.
  - ✅ `feat(auth): add login form with zod validation` (`proposed — confirm`)
  - ❌ `Initial commit` (detected: the only commit, `921bc42` — no type)
- One logical change per commit; never `--no-verify`. Header without a type → REL-1 (P4).

## Ticket key
- `ticketPattern`: `null` → off (user). Commit headers are not checked for a ticket (REL-2 inactive).

## Branches (config `branchPattern` = `{type}/{slug}/{slug}`)
- Shape: `<type>/<initials>/<topic>`; `{slug}` = lower-case words joined by `-`.
- `branchTypes`: `feature`, `fix`, `chore`, `docs`, `refactor`, `test` · `exemptBranches`: `main`.
  - ✅ `feature/hr/setup-project` (detected: current local branch)
  - ❌ `feat/hr/setup-project` (type `feat` not in `branchTypes`) · ❌ `feature/setup-project` (two segments)
- Checked by `.claude/scripts/check-git-names.mjs branch` in pre-commit and by `/review-code` (REL-3, P4).
- Base branch: `main` (config `baseBranch`, remote `origin`). Direct pushes to `main` / `master` are blocked by pre-push.

## Pull requests
- Open PRs against `main` with `gh pr create --base main` (remote is GitHub: `origin`).
- Before opening: `npm run lint`, `npm run typecheck`, `npm test` green; run `/review-code`.
- PR description lists the requirement doc(s) covered (`requirement/<feature>.md`) and `TC-FE-*` tickets automated.

## Versioning and release
- Semver in `frontend/package.json` `version` (now `0.1.0`, detected). `feat` → minor, `fix` → patch, breaking → major
  (stays `0.x` until the first release).
- Tags: none yet (detected). Tag format `TODO: confirm` (one repo, two apps: `frontend-v<version>` or a shared `v<version>`).
- Changelog: none (detected) → `TODO: confirm` whether to add `CHANGELOG.md`.
- Release: `npm version <patch|minor|major> --no-git-tag-version` in `frontend/`, commit `chore(release): <version>`,
  then `gh release create <tag> --generate-notes` (`proposed — confirm`).
