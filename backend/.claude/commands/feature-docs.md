---
description: Create or update a feature doc in docs/features/ from the auth-backend code (and git / PR history for the "why"), and keep the docs/README.md index current.
argument-hint: "[feature | paths | MR-number | branch] [--new | --enhance] [--base branch]"
---

Arguments: $ARGUMENTS

Config: `.claude/review-config.json` (`docsDir: docs/features`, `docsIndex: docs/README.md`, `baseBranch: main`). Run git commands from `backend/`.

## Source
- Same base + modes as `/review-code`: none → `BASE...HEAD` + uncommitted · paths · PR number (`gh pr view <n> --json title,body` + `gh pr diff <n>`) · branch → `BASE...origin/<branch>`.
- Feature name → find its files: `src/modules/<feature>/`, its routes (`@Controller('<path>')`), DTOs, entities, `ErrorCode` values, env vars in `src/config/env.validation.ts`, specs in `test/<feature>.e2e-spec.ts` and `src/**/<feature>*.spec.ts`.
- "Why" → `git log --format='%h %s' -- <files>`, PR description, `requirement/<feature>.md`, `test-cases/<feature>.md`.
- Several features in the diff → ask which one(s) (AskUserQuestion).

## NEW vs ENHANCE
- `<docsDir>/<feature>.md` exists → ENHANCE, else NEW; `--new` / `--enhance` override.
- NEW sections (drop empty ones): `Updated: <YYYY-MM-DD>` · Overview · Why · How it works (mermaid `sequenceDiagram` when 3+ parts, e.g. controller → service → DB) · Usage (curl / request + response envelope) · Configuration (env var names only) · API (method, path, auth, status codes, `ErrorCode`s) · Files · Security · Testing (spec files + test-case IDs) · Limitations · Changelog.
- ENHANCE: edit only affected sections, remove outdated text, add `## Migration` for a breaking change (old → new route / field), bump `Updated:`, add one Changelog line.

## Rules
- Facts only from code; unknown → `TODO:`. Requirement items not built yet → Limitations ("planned per `requirement/<file>.md`").
- No secrets: env vars by name only, never values from `.env` / `.env.test`; mask any token in examples (`eyJ****`).
- ≤120 lines per doc; longer → split (`<feature>-api.md`) and link.
- Docs live only in `docs/features/`; never write docs into `.claude/` or `src/`.
- Update the Features table in `docs/README.md` (row: feature · link · updated date · one-line summary); create `docs/README.md` from the index layout if missing. No separate index inside `docs/features/`.
- Don't commit; suggest `docs(<feature>): add` or `docs(<feature>): update`.

## Examples
```text
/feature-docs health                         # NEW docs/features/health.md from src/modules/health
/feature-docs src/common --new               # error / response envelope doc
/feature-docs auth --enhance                 # update after the auth module changes
/feature-docs feature/hr/setup-project       # features touched on that branch
/feature-docs 12                             # from PR #12 diff + description
```
