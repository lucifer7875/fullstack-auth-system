---
description: Review auth-frontend changes against project guidelines (P1–P4 report + issue register), or fix findings from a saved report.
argument-hint: "[files/folders... | MR-number | branch | full <branch> [paths]] [--only folder] [--base branch] [--full-recheck] [--accept <ID> \"reason\"] [--fix-all | --fix <IDs>] [--report path]"
---

Arguments: $ARGUMENTS

Use the `project-code-review` skill (workflow, area → templates, severity, token budget) and
`.claude/skills/project-code-review/templates/report-template.md`. Config: `.claude/review-config.json`.

## Flags that skip the review
- `--accept <ID> "<reason>"` → set that row in `docs/code-review/open-issues.md` to `accepted` + reason + date. Stop.
- `--fix-all` / `--fix <IDs>` → Fix mode (below). No new review.

## Base and range
- Base: `--base` → config `baseBranch` (`main`) → `git symbolic-ref --short refs/remotes/origin/HEAD` → `main`.
- `git fetch origin --prune`, `BASE=origin/<base>`; no remote → local `<base>` (say so); base without commits → review
  staged + unstaged files fully. Always three-dot `BASE...X`.
- Register flow (every mode): read register → re-check `open` rows → review only `<last Head>..HEAD` when the last
  report for this target has a `Head` that is an ancestor of HEAD → label New / Carried over → update register.
  `--full-recheck` → ignore the last Head, full range (register still used).

## Modes
| Argument | Range |
| --- | --- |
| none | `BASE...HEAD` + uncommitted + untracked |
| paths | same, `-- <paths>`; no changes → review those files fully |
| number | ask first (AskUserQuestion): No description — standard review · Use the PR's own description (`gh pr view <n> --json title,body`) · Other = typed |
| | none → `gh pr diff <n>` (fallback: `git fetch origin pull/<n>/head:pr-<n>`) vs its target |
| | description → fetch to `pr-<n>`, review `BASE...pr-<n>`; split into R1, R2… → ✅ / ⚠️ (P3) / ❌ (P2); out-of-scope → P4; fill Requirement coverage |
| branch | `BASE...origin/<branch>` |
| `full <branch> [paths]` | `git ls-tree -r --name-only <branch>` + `git show <branch>:<file>`; always full range; no branch-name check |
| `--only <folder>` | filter any mode |
- Skip: `node_modules/`, `.next/`, `coverage/`, `package-lock.json`, `skills-lock.json`, `tsconfig.tsbuildinfo`,
  `next-env.d.ts`, binaries, config `ignore`. > 300 files → show the plan, ask.
- Name checks: `branchPattern` set → REL-3 on the current branch / PR source branch / `<branch>`; `ticketPattern` is
  `null` → REL-2 skipped; REL-1 on every commit header in the range.
- Token budget: whole run < 100k; diff > ~40k tokens or full mode → `src/proxy.ts`, `src/lib/`, `src/store/`,
  `src/features/auth/` first, rest under Needs verification with `/review-code --only <folder>`.

## Output
- Save `docs/code-review/<YYYY-MM-DD>-<HHmm>-<target>.md` (target = branch / `pr-<n>` / `full-<branch>` / first path;
  `/` → `-`); never overwrite (add `-2`); every verified finding, no cap.
- Last step: `node .claude/skills/project-code-review/scripts/fill-token-usage.mjs --report <path>`.
- Add a row at the top of the **Code reviews** table in `docs/README.md` (date, target, verdict, P1/P2/P3/P4,
  fixed / open / new, total tokens, link).
- Chat: verdict · P1–P4 counts · fixed / still open / new · top 3 · total tokens · report path.

## Fix mode — `--fix-all` · `--fix P2-1,P3-4` · `--fix P1,P2` · `--fix "<register ID>"` (`--fix-P2-1` also accepted)
- Report: `--report <path>` → newest report in `docs/code-review/` for the target. None → "Run `/review-code` first", stop.
  No P1–P4 findings → "Nothing to fix", stop. Unknown ID → list valid IDs from the report, stop.
- Never fixed: Suggestions, Pre-existing, `accepted` rows, ❌ missing requirements (feature work — tell the user),
  REL-* findings (history rewrite / branch rename — print the command instead).
- Report `Head` ≠ HEAD → re-locate each finding by grepping its Evidence; not found → ⏭ skipped "code changed — re-run `/review-code`".
- Plan first: one table (finding · ID · file · one-line fix). Ask once (one AskUserQuestion, batched) only for risky
  fixes: API contract / response-type change in `src/types/api.ts` · add / upgrade / remove a dependency (incl.
  `npm audit fix`) · delete a file · one finding touching > 5 files · any UI or business-logic change. No → skip it.
- **No-side-effect guard (STRICT)**
  - Business logic: for every valid input the result stays identical — return values, auth status transitions,
    redirects, API calls made, permissions for legitimate users. Security / validation fixes only reject invalid input.
  - UI: no change to rendered output — markup structure, `className`s, layout, copy, routes, props / events. A11y or
    missing-state fixes add only what the rule names (`aria-label`, `alt`, an error branch) with no visual change.
  - Classify each fix `none` / `UI` / `business logic` before editing; not `none` → into the risky-fix question with the
    exact behaviour change; No or unclear → ⏭ skipped "changes UI / business logic".
  - After each fix: inspect its `git diff` hunks; a line changed outside the finding's location or an unapproved
    behaviour change → undo that fix → ❌ failed.
  - Run the touched files' tests before (baseline) and after (`npx jest --findRelatedTests <files>`); a test that passed
    must still pass. Never edit or delete an existing assertion; only add tests.
- Fix P1 → P4, one finding at a time: read the location ±30 lines only; apply the report's **Fix** per `code-guidelines`
  + `security-checklist.md` + the Ponytail precedence line; several findings in one file → one edit; smallest change,
  no unrelated refactors / renames / formatting. `LINT-*` → `npx eslint --fix <files>` first, then by hand.
  P1 / P2 Security or Correctness fix in `src/lib/`, `src/store/`, `src/features/`, `src/proxy.ts` → add a regression test beside it.
- Verify once: `npx eslint --max-warnings=0 <changed files>`, `npm run typecheck`, related tests vs baseline. A failure
  caused by a fix → correct it once; still failing → undo only that fix's own edits (never `git checkout` / `git stash`) → ❌ failed.
- Append to the end of the report (don't rewrite it):
  ```markdown
  ## Fix log — <YYYY-MM-DD HH:mm>
  | Finding | ID | Result | Impact | Files | Note |
  | --- | --- | --- | --- | --- | --- |
  | P2-1 | `<register ID>` | ✅ fixed / ⏭ skipped / ❌ failed | none / UI (approved) / business logic (approved) | `<file:line>` | <reason if not fixed> |
  Checks: lint <pass/fail> · type-check <pass/fail> · tests <pass/fail/not run> (baseline <n> passing → now <n> passing)
  Tokens (fix run): {{input_tokens}} input ({{cache_read_tokens}} cache reads) · {{output_tokens}} output · {{total_tokens}} total
  ```
- Register: fixed rows stay `open` with Note `fix applied <date> — confirm with /review-code`; skipped / failed unchanged.
- Last step: `node .claude/skills/project-code-review/scripts/fill-token-usage.mjs --report <path>`.
- Chat: ✅ fixed n · ⏭ skipped n · ❌ failed n · changed files · checks · fixes with Impact ≠ none · total tokens ·
  next `/review-code` · suggested commit `fix: resolve review findings P2-1, P3-4`. Never commit.
- Budget < 100k: many findings → P1 / P2 first, stop before the budget, print `--fix <IDs>` for the rest.

## Examples
```
/review-code                                    # current branch vs origin/main, incremental
/review-code src/lib src/store                  # only these paths
/review-code 12                                 # GitHub PR #12 (asks for a description first)
/review-code feature/hr/setup-project           # a remote branch vs main
/review-code full main                          # whole main branch, highest-risk folders first
/review-code --only src/features/auth           # filter any mode
/review-code --full-recheck                     # ignore the last Head, review the full range
/review-code --accept "<register ID>" "<reason>"
/review-code --fix-all                          # fix every finding of the newest report
/review-code --fix P2-1,P3-4
```
