---
description: Review auth-backend changes (branch, paths, PR, full branch) with the project-code-review skill, save a P1–P4 report, track issues across runs, or fix findings from a saved report.
argument-hint: "[files/folders... | MR-number | branch | full <branch> [paths]] [--only folder] [--base branch] [--full-recheck] [--accept <ID> \"reason\"] [--fix-all | --fix <IDs>] [--report path]"
---

Arguments: $ARGUMENTS

Use the `project-code-review` skill (workflow, severity, finding rules, token budget) and `.claude/skills/project-code-review/templates/report-template.md`. Config: `.claude/review-config.json`. Run all git commands from `backend/` (git root is `..`); paths in reports are relative to `backend/`.

## Flags that skip the review
- `--accept <ID> "reason"` → set that row in `docs/code-review/open-issues.md` to `accepted` + reason + today's date; stop.
- `--fix-all` / `--fix <IDs>` → Fix mode (below); stop after it.

## Base + range
- Base: `--base` → config `baseBranch` (`main`) → `git symbolic-ref --short refs/remotes/origin/HEAD` → `development` / `develop` / `main` / `master`.
- `git fetch origin --prune` → `BASE=origin/<base>`; no remote → local `<base>` (say so); base without commits → review staged + unstaged files fully.
- Register flow (every mode): read register → re-check open rows → newest report for the same target has `Head: <sha>` that `git merge-base --is-ancestor <sha> HEAD` accepts → review `<sha>..HEAD` + uncommitted; else full `BASE...HEAD`. `--full-recheck` → always full range (register still used).

## Modes (three-dot `BASE...X`)
| Argument | Diff |
| --- | --- |
| none | `BASE...HEAD` + uncommitted + untracked (`git status --porcelain`) |
| paths | same `-- <paths>`; no changes there → review the files fully |
| number | ask first (AskUserQuestion): "No description — standard review" · "Use the PR's own description" (`gh pr view <n> --json title,body`) · Other = typed description |
| branch | `BASE...origin/<branch>` |
| `full <branch> [paths]` | `git ls-tree -r --name-only <branch>` + `git show <branch>:<file>`; always full range, no branch-name check |
| `--only <folder>` | filter any mode |
- Number, no description → `gh pr diff <n>` (vs the PR's own target); fallback `git fetch origin pull/<n>/head:pr-<n>`.
- Number + description → `git fetch origin pull/<n>/head:pr-<n>`, review `BASE...pr-<n>` with BASE = resolved base; split the description into R1, R2… → ✅ done / ⚠️ partial (P3) / ❌ missing (P2); out-of-scope changes → P4; fill `Requirement coverage`.
- Skip `package-lock.json`, `skills-lock.json`, `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, config `ignore`.
- > 300 files → show the plan (folders, order) and ask before starting.

## Name check
- `branchPattern` set → check the branch (current / PR source / `<branch>` argument) with `node -e` using the same matching as `.claude/scripts/check-git-names.mjs` → mismatch = `REL-4` (P4), ID `branch › REL-4`, Location `branch <name>`. `exemptBranches` skip.
- `ticketPattern` is `null` → no commit ticket check. Commit headers in range: `git log --no-merges --format='%h %s' <range>` → non-Conventional → `REL-1`.

## Token budget
Whole run < 100,000 tokens. Diff > ~40k tokens → highest-risk folders first (`src/modules/auth`, guards, `src/config`, `src/database`, controllers), rest under Needs verification with `/review-code --only <folder>`.

## Output
- Save (config `saveReports: true`) to `docs/code-review/<YYYY-MM-DD>-<HHmm>-<target>.md`; target = branch (`/` → `-`) / `pr-<n>` / `full-<branch>` / first path. Create the folder if missing; never overwrite (add `-2`). Every verified finding, no cap.
- Update the register (§ skill step 8), then add a row at the top of `docs/README.md` › Code reviews: date · target · verdict · P1/P2/P3/P4 · fixed / open / new · total tokens · report link.
- **Last step:** `node .claude/skills/project-code-review/scripts/fill-token-usage.mjs --report <path>`.
- Chat: verdict · P1–P4 counts · fixed / still open / new · top 3 · total tokens · report path.

## Fix mode — `--fix-all` · `--fix <IDs>` (runs no new review)
| Selector | Fixes |
| --- | --- |
| `--fix-all` | every P1–P4 finding in the report |
| `--fix P2-1,P3-4` (or `--fix-P2-1`) | those finding numbers |
| `--fix P1` / `--fix P1,P2` | every finding of that severity |
| `--fix "<register ID>"` | that register ID |
- Report: `--report <path>` → else newest report in `docs/code-review/` for the target. None → "Run `/review-code` first", stop. No P1–P4 → "Nothing to fix", stop. Unknown ID → list valid IDs, stop.
- Never fixed: Suggestions, Pre-existing, `accepted` rows, ❌ missing requirements (tell the user to build them), `REL-1` / `REL-4` (print `git commit --amend` / `git branch -m <name>` instead).
- Report `Head` ≠ HEAD → re-locate each finding by grepping its Evidence; not found → ⏭ skipped "code changed — re-run `/review-code`".
- Plan first: one table (finding · ID · file · one-line fix). Ask once (one batched AskUserQuestion) only for risky fixes: migration / entity change · response shape, status code, `ErrorCode`, cookie or route change (every `API-7`) · dependency add / upgrade / remove (incl. `npm audit fix`) · file delete · one finding touching > 5 files · any business-logic change. No → skip it.
- **No-side-effect guard (STRICT):** for every valid input the result stays identical — same return values, status codes, `ErrorCode`s, envelope, DB writes, cookies, permissions for legitimate users. Security / validation fixes may only reject invalid or malicious input. Classify each fix `none` / `business logic` before editing; not `none` → goes into the risky-fix question with the exact behaviour change; No or unclear → ⏭ skipped "changes business logic". After each fix check its `git diff` hunks; a line outside the finding's location or an unapproved behaviour change → undo that fix → ❌ failed.
- Baseline first: `npm test -- <touched module paths>` (+ `npm run test:e2e` if a controller is touched and the test DB is available). A test that passed before must still pass. Never edit or delete an existing assertion — only add tests.
- Fix P1 → P4, one finding at a time; read only the location ±30 lines; several findings in one file → edit once; smallest change, no unrelated refactors. Follow `code-guidelines` + `security-checklist.md` + the Ponytail precedence line. `LINT-*` → `npx eslint --fix <files>` first. P1 / P2 Security or Correctness → add a regression test in the layout from `testing.md`.
- Verify once: `npx eslint <changed files>` · `npm run typecheck` · tests of touched modules vs baseline. A failure from a fix → correct once; still failing → undo only that fix's own edits (never `git checkout` / `git stash`) → ❌ failed.
- Append to the end of the report (don't rewrite it):
  ```markdown
  ## Fix log — <YYYY-MM-DD HH:mm>
  | Finding | ID | Result | Impact | Files | Note |
  | --- | --- | --- | --- | --- | --- |
  | P2-1 | `<register ID>` | ✅ fixed / ⏭ skipped / ❌ failed | none / business logic (approved) | `<file:line>` | <reason if not fixed> |
  Checks: lint <pass/fail> · type-check <pass/fail> · tests <pass/fail/not run> (baseline <n> passing → now <n> passing)
  Tokens (fix run): {{input_tokens}} input ({{cache_read_tokens}} cache reads) · {{output_tokens}} output · {{total_tokens}} total
  ```
- Register: fixed rows stay `open`, Note `fix applied <date> — confirm with /review-code`. Last step: `fill-token-usage.mjs --report <path>`.
- Chat: ✅ fixed n · ⏭ skipped n · ❌ failed n · changed files · checks · approved behaviour changes · total tokens · next `/review-code` · suggested commit `fix: resolve review findings <IDs>`. Never commit. Budget < 100k: P1 / P2 first, print `--fix <IDs>` for the rest.

## Examples
```text
/review-code                                   # current branch vs origin/main, incremental
/review-code src/modules/health                # only these paths
/review-code 12                                # PR #12 (asks for a description first)
/review-code feature/hr/setup-project          # a remote branch vs main
/review-code full main --only src/common       # whole branch content, one folder
/review-code --full-recheck                    # ignore the last Head, full range again
/review-code --accept "<register ID>" "<reason>"
/review-code --fix-all
/review-code --fix P2-1,P3-4
/review-code --base main --report docs/code-review/<report>.md --fix P1
```
