---
description: Create or update a feature doc in docs/features/ from the auth-frontend code and keep docs/README.md current.
argument-hint: "[feature | paths | MR-number | branch] [--new | --enhance] [--base branch]"
---

Arguments: $ARGUMENTS

Config: `.claude/review-config.json` (`docsDir` = `docs/features`, `docsIndex` = `docs/README.md`, `baseBranch` = `main`).

## Source
- Same base and modes as `/review-code` (none → `BASE...HEAD` + uncommitted; paths; PR number via `gh pr view <n>
  --json title,body` + `gh pr diff <n>`; branch → `BASE...origin/<branch>`).
- Feature name → grep for its files: `src/app/(public)/<route>/`, `src/app/(protected)/<route>/`,
  `src/features/<feature>/`, `src/components/`, `src/store/`, `src/lib/`, `src/proxy.ts`, and its tests.
- "Why" → `requirement/<feature>.md`, `git log --format='%h %s' BASE...HEAD -- <files>`, PR description.
- Test coverage → the matching `test-cases/<feature>.md` tickets (`TC-FE-<AREA>-<NNN>`) and the `*.test.ts(x)` files.
- Token budget: whole run < 100k tokens — `git diff --stat` first, read only needed ranges, never a file twice, no subagents.

## NEW or ENHANCE
- `docs/features/<feature>.md` exists → ENHANCE, else NEW; `--new` / `--enhance` override. Several features in the diff → ask which.
- File name = kebab-case feature name matching `requirement/<feature>.md` when one exists.

## NEW doc sections (drop empty ones)
`Updated: <YYYY-MM-DD>` · Overview · Why · How it works (mermaid diagram when 3+ parts interact) · Usage ·
Configuration · API / Interfaces · Files · Security · Testing · Limitations · Changelog.
- API / Interfaces: backend endpoints called (`/api/...`), `ApiError` codes handled, store fields read / written.
- Security: what the feature does with cookies, redirects, user input (link `security.md` rule IDs).
- Testing: test files + `TC-FE-*` tickets covered.

## ENHANCE
- Edit only the affected sections, delete outdated text, add `## Migration` for a breaking change, update `Updated:`,
  append one Changelog line `<date> — <change>`.

## Rules
- Facts from code only; unknown → `TODO:`. No secrets: env vars by name only (`BACKEND_URL`).
- ≤ 120 lines per doc; longer → split into `<feature>-<part>.md` and link them.
- Update the **Features** table in `docs/README.md` (Feature · Doc link · Updated · one-line Summary); create
  `docs/README.md` from the `/create-skill` §0b layout if missing. No separate index inside `docs/features/`.
- Docs live only in `docs/features/`; never in `.claude/`, `src/` or `requirement/` (requirements stay hand-written).
- Don't commit; suggest `docs(<feature>): add` or `docs(<feature>): update`.

## Examples
```
/feature-docs user-login                 # NEW or ENHANCE docs/features/user-login.md
/feature-docs src/lib/api-client.ts      # token-refresh doc from that file
/feature-docs protected-routes --enhance
/feature-docs 12                         # from GitHub PR #12
/feature-docs feature/hr/setup-project   # everything on that branch vs main
```
