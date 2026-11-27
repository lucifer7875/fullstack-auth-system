---
name: project-code-review
description: Review auth-backend (NestJS + TypeORM/PostgreSQL) code against its project guidelines. Use whenever asked to review, check, audit or verify code, diffs, MRs or PRs in this project.
---

# auth-backend code review

Never edit code during a review (only `/review-code --fix-all | --fix <IDs>` changes code). Mask secrets / tokens / PII in the report (`sk_****`, `j***@x.com`).

## Workflow
1. Read `docs/code-review/open-issues.md`; re-check every `open` row of this branch at its location ±20 lines (moved → grep the evidence once) → ✅ fixed · ⚠️ partly fixed · ❌ still open · ➖ gone. Skip `accepted`.
2. Range: last report for the same target has `Head: <sha>` that is an ancestor of HEAD → `<sha>..HEAD` (+ uncommitted); else / `--full-recheck` → `BASE...HEAD`.
3. Scope = changed lines only; drop `package-lock.json`, `skills-lock.json`, `dist/`, `coverage/`, `node_modules/`, config `ignore`.
4. Classify areas, load ONLY the matching templates (every review: `security.md` + `security-checklist.md` B, C1, C5):
| Area | Paths | Templates (`../code-guidelines/templates/`) |
| --- | --- | --- |
| Auth / guards / tokens | `src/modules/auth/**`, `**/guards/**`, `**/decorators/**` | `security.md`, `nestjs-standards.md` |
| Controllers / DTOs / Swagger | `**/*.controller.ts`, `**/dto/**`, `src/swagger.setup.ts` | `api-design.md` |
| Errors / logging | `src/common/filters/**`, any `catch` / `throw` / `Logger` | `error-handling.md` |
| DB | `**/entities/**`, `src/database/**`, repository calls | `project-performance.md`, checklist C1 + C5 |
| App setup / config | `src/main.ts`, `src/app.*.ts`, `src/config/**`, `.env*.example` | `security.md`, `nestjs-standards.md` |
| Services / modules | `**/*.service.ts`, `**/*.module.ts` | `nestjs-standards.md`, `project-rules.md` |
| Tests | `**/*.spec.ts`, `test/**` | `testing.md` |
| Tooling | `eslint.config.mjs`, `package.json`, `.husky/**` | `lint.md`, `git-release.md` |
| Commits + branch | `git log` range, branch name | `git-release.md` |
5. Run on changed files: `npx eslint <files>` and `npm run typecheck` (`| head -60`). Tests touched → `npm test -- <paths>`.
6. Check in order: correctness → security → API → errors → performance → tests → standards → project rules → docs → release (branch name `REL-4`).
7. Write the report from `templates/report-template.md` to `docs/code-review/<YYYY-MM-DD>-<HHmm>-<target>.md` (never overwrite → `-2`).
8. Update the register: fixed → `fixed` + date · still open → bump `Last checked` · gone → `gone` · new → add `open` row. Never delete rows.
9. Add a row at the top of the Code reviews table in `docs/README.md`.
10. **Last step:** `node .claude/skills/project-code-review/scripts/fill-token-usage.mjs --report <report path>` (never estimate tokens by hand; no `node` → leave placeholders, say so).

## Severity + verdict
| Level | Use for |
| --- | --- |
| P1 Critical | exploitable hole, leaked secret, data loss, crash in main flow, type-check / build error |
| P2 High | functional bug, lint gate fails (incl. limits), missing authz / validation, ❌ missing requirement, `API-7`, `ERR-1…3` |
| P3 Medium | guideline breach, missing test / test outside layout, disable without reason, ⚠️ partial requirement |
| P4 Low | naming, copy, small refactor, out-of-scope change, branch-name mismatch |
Verdict: any P1 → `❌ Changes requested` · any P2 / P3 → `⚠️ Approve after fixes` · else `✅ Approve`.

## Finding rules
- Counts only with a rule ID from `templates/review-checklist.md` AND the exact line quoted as Evidence (≤5 lines). No rule → Suggestions. Can't quote → drop.
- Severity = the rule's fixed severity (raise only for a proven exploit / data loss, say why). Duplicates → one finding, several Locations.
- Untouched lines → Pre-existing (not counted, not in register). Lint baseline is 0/0 — every lint error in changed lines counts.
- Register ID = `<file stem> › <rule ID>` (+ `› <function>` if repeated); branch findings `branch › REL-4`. Label New / Carried over.

## Token budget (whole run < 100,000 tokens)
1. `git diff --stat` first; read the diff with `-U3`; open only ±30 lines when a hunk lacks context; never read a file twice.
2. Load only the templates for touched areas (+ `security.md`, `security-checklist.md`).
3. Lint / type-check changed files only, `| head -60`; evidence ≤5 lines, never full tool output.
4. No subagents. Grep before reading. Register re-check = location ±20 lines only.
5. Diff > ~40k tokens → review in order auth, security, DB, API, then alphabetical; stop before budget; list the rest under Needs verification with `/review-code --only <folder>`.
6. Chat = verdict + P1–P4 counts + fixed / open / new + top 3 + total tokens + report path. Write the report once, never re-read it.
