---
name: project-code-review
description: Review auth-frontend (Next.js 16 App Router + React 19 + TypeScript) code against its project guidelines. Use whenever asked to review, check, audit or verify code, diffs, MRs or PRs in this project.
---

# project-code-review — auth-frontend

Frontend only (no DB → security-checklist sections A + B, no C). Config: `.claude/review-config.json`.
Rules, IDs, severities, finding rules: `templates/review-checklist.md`. Report format: `templates/report-template.md`.

## Workflow
1. Read the register `docs/code-review/open-issues.md` (missing → create it; first review of the branch = full review).
2. Re-check every `open` row of this branch at its last location (±20 lines; moved → grep the evidence line once) →
   ✅ fixed · ⚠️ partly fixed · ❌ still open · ➖ gone. Skip `accepted` rows.
3. Scope = only new code: last report for this target has `Head: <sha>` that is an ancestor of HEAD → `<sha>..HEAD`
   (+ uncommitted); else `BASE...HEAD`. Drop config `ignore` globs, lockfiles, `.next/`, `coverage/`.
4. Classify touched areas and load ONLY the matching `../code-guidelines/templates/` files (table below).
5. Lint + type-check changed files: `npx eslint --max-warnings=0 -f unix <files> | head -60` · `npm run typecheck 2>&1 | head -60`.
6. Check in order: correctness, security, errors, performance, accessibility, tests, standards, project rules, docs, release.
7. Write the report once to `docs/code-review/<YYYY-MM-DD>-<HHmm>-<target>.md` (`Head: <sha>`, Previous findings).
8. Update the register (fixed + date · still open → `Last checked` · gone · new rows `open`; never delete rows).
9. Last step: `node .claude/skills/project-code-review/scripts/fill-token-usage.mjs --report <report path>`
   (never estimate tokens by hand; no `node` → leave the placeholders and say so).

## Area → path globs → templates (every review also loads `security.md` + `security-checklist.md`)
| Area | Globs | Templates |
| --- | --- | --- |
| Routes / pages / layouts | `src/app/**` | `nextjs-standards.md`, `ui-builder.md`, `accessibility.md` |
| Error boundaries / mapping | `**/error.tsx`, `**/global-error.tsx`, `src/lib/errors.ts`, any `catch` / `throw` / `console.` | `error-handling.md` |
| Route protection | `src/proxy.ts`, `src/app/(protected)/**` | `nextjs-standards.md` |
| API client / features / store | `src/lib/**`, `src/features/**`, `src/store/**`, `src/types/**` | `project-rules.md`, `project-performance.md` |
| Components / forms | `src/components/**`, `**/schemas.ts` | `ui-builder.md`, `accessibility.md`, `project-rules.md` |
| Tests | `**/*.test.{ts,tsx}`, `jest.config.mjs`, `jest.setup.ts` | `testing.md` |
| Config / deps | `next.config.ts`, `package.json`, `eslint.config.mjs`, `tsconfig.json`, `.env.example` | `lint.md`, `security.md` |
| Hooks | `.husky/**`, `commitlint.config.mjs`, `.secretlintrc.json` | `git-hooks.md` |
| Commits / branch | `git log` of the range, branch name | `git-release.md` |

## Severity and verdict
| Level | Use for |
| --- | --- |
| P1 Critical | exploitable hole, leaked secret, data loss, crash in main flow, type-check / build error |
| P2 High | functional bug, lint gate fails, missing authz / validation, a11y blocker, ❌ missing requirement, ERR-1…3 |
| P3 Medium | guideline breach, missing test / test outside the colocated layout, missing loading / empty / error state, disable without reason, ⚠️ partial requirement |
| P4 Low | naming, copy, small refactor, out-of-scope change to confirm, branch-name mismatch |
- Any P1 → `❌ Changes requested` · any P2 / P3 → `⚠️ Approve after fixes` · only P4 / none → `✅ Approve`.
- Never edit code during a review (only `/review-code --fix…` does). Mask secrets / PII in the report (`ghp_****`, `j***@x.com`).

## Token budget (whole run < 100,000 tokens)
1. `git diff --stat` first, then the diff with `-U3`; open a file only for a needed range (±30 lines); never read a file twice.
2. Load only the templates for touched areas (+ `security.md`, `security-checklist.md`).
3. Lint / type-check changed files only, `| head -60`; evidence ≤5 lines; never paste full tool output.
4. No subagents. Grep before reading. Diff > ~40k tokens → review `src/proxy.ts`, `src/lib/`, `src/store/`,
   `src/features/auth/` first, stop before the budget, list the rest under Needs verification with `--only <folder>`.
- Chat output = verdict + P1–P4 counts + top 3 + report path. Total > 100k → Needs verification: "Over token budget — re-run with `--only <folder>`".
