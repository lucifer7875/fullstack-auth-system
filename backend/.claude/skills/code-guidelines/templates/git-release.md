# Git + release (auth-backend)

Config: `.claude/review-config.json` (`baseBranch: main`, `remote: origin`). Repo root is `fullstack-auth-system/`; this backend lives in `backend/`.

## Commits — Conventional Commits (user decision, enforced by commitlint in `commit-msg`)
- Header `<type>(<optional scope>): <imperative summary>`; types from `@commitlint/config-conventional`: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scope = module or area: `auth`, `users`, `health`, `config`, `database`, `common`.
  ✅ `feat(auth): rotate refresh tokens with reuse detection`
  ❌ `Initial commit` · `updated stuff`
- Security fixes use `fix(security): …` so they are easy to find in history.
- Breaking API change → `feat(auth)!: …` + `BREAKING CHANGE:` footer naming the old and new route (see `api-design.md` › Breaking).
- Ticket key in header: off (`ticketPattern: null`).
- Claude never commits; it suggests the message.

## Branches
- Pattern `{type}/{slug}/{slug}` — type, author initials, kebab-case topic (`branchPattern` in config). Types: `feature`, `fix`, `chore`, `docs`, `refactor`, `test`, `hotfix`. Exempt: `main`.
  ✅ `feature/hr/setup-project` (real branch)
  ❌ `setup-project` · `feature/setup-project` · `wip/hr/setup-project`
- Checked by the `pre-commit` hook (`node .claude/scripts/check-git-names.mjs branch`) and by `/review-code` (`REL-4`, P4).
- Branch from `main`; open a PR into `main`. Direct pushes to `main` / `master` are blocked by `pre-push`.
- Rename a wrong branch: `git branch -m <new-name>` (then `git push origin -u <new-name>` and delete the old remote branch).

## Pull requests
- `gh pr create --base main` (remote is GitHub: `origin` → github.com).
- Before opening: `npm run lint` · `npm run typecheck` · `npm test` · `npm run test:e2e` (if HTTP / DB code changed) · `/review-code`.
- PR description lists: what changed, requirement file(s) covered (`requirement/<feature>.md`), test-case IDs covered (`TC-BE-…`).

## Dependencies
- Install with `npm install --save-exact <pkg>@<version>`; commit `package.json` + `package-lock.json` together (`REL-2`, `REL-3`).
- New `@nestjs/*` package → same major as `@nestjs/core` (12); update the table in `STACK.md` §6.

## Versioning + release
- `package.json` `version` (now `0.1.0`) follows SemVer: breaking API → major (minor while `0.x`), `feat` → minor, `fix` → patch.
- No tags and no `CHANGELOG.md` exist yet. Release steps `proposed — confirm`:
  1. `npm version <patch|minor|major> --no-git-tag-version` in `backend/`.
  2. Add a `CHANGELOG.md` entry grouped by `feat` / `fix` / `security`.
  3. Tag `backend-v<version>` (prefix because the repo also holds `frontend/`): `git tag backend-v0.2.0` → `gh release create backend-v0.2.0 --generate-notes`.
- Migrations ship with the release that needs them; run `npm run migration:run` before starting the new build.
