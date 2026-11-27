# Review checklist — rule IDs (fixed; never renumber, new checks take the next free number)

Severity levels → `../SKILL.md › Severity`. Rule text lives in `../../code-guidelines/templates/<file>`; this table only maps IDs.

## Finding rules
- A finding needs a rule ID below AND the exact changed line quoted as Evidence; no rule → "Suggestions", no line → drop it.
- Severity = the fixed severity here; raise only for a proven exploit / data loss and say why.
- Only lines changed in the reviewed range count; problems in untouched code → Pre-existing (not counted, not in register).
- Duplicates → one finding with several Locations. Lint / type-check / test / audit output decide `LINT-*`.
- Register ID = `<file stem> › <rule ID>` (+ ` › <function>` when the same rule hits twice in one file);
  commit findings `<short sha> › <rule ID>`; branch findings `branch › <rule ID>`.

## SEC-A — security-checklist.md section A (frontend)
| ID | Check | Sev | ID | Check | Sev |
| --- | --- | --- | --- | --- | --- |
| SEC-A1 | query / path params validated | P2 | SEC-A10 | file input type + size limited | P3 |
| SEC-A2 | no param value in raw HTML / `eval` | P1 | SEC-A11 | no secret in client code / `NEXT_PUBLIC_*` | P1 |
| SEC-A3 | `?next=` redirect allowlisted | P2 | SEC-A12 | no token in `localStorage` / `sessionStorage` / `persist` | P1 |
| SEC-A4 | no secret / token / PII in query string | P2 | SEC-A13 | logout clears store + session state | P2 |
| SEC-A5 | UI guard not the only protection | P3 | SEC-A14 | state change not via GET; CSRF per SameSite | P2 |
| SEC-A6 | raw HTML only through a sanitizer | P1 | SEC-A15 | third-party script pinned + SRI | P3 |
| SEC-A7 | user URL in `href` / `src` validated | P2 | SEC-A16 | CSP without `unsafe-inline` / `unsafe-eval` | P3 |
| SEC-A8 | `target="_blank"` has `rel="noopener noreferrer"` | P3 | SEC-A17 | no sensitive data in browser console | P2 |
| SEC-A9 | client validation mirrors backend | P3 | | | |

## SEC-B — section B (applies to server code here: `src/proxy.ts`, `next.config.ts`, any route handler)
| ID | Check | Sev | ID | Check | Sev |
| --- | --- | --- | --- | --- | --- |
| SEC-B1 | every input schema-validated | P2 | SEC-B9 | no stack trace / internal path in responses | P2 |
| SEC-B2 | max lengths / ranges / body size | P3 | SEC-B10 | rate limiting on auth endpoints | P2 |
| SEC-B3 | endpoint checks authentication | P1 | SEC-B11 | CORS known origins only | P2 |
| SEC-B4 | ownership check (IDOR) | P1 | SEC-B12 | SSRF: outbound URL allowlisted | P1 |
| SEC-B5 | role check server-side | P1 | SEC-B13 | no user input in shell commands | P1 |
| SEC-B6 | token signature / expiry / issuer / audience | P1 | SEC-B14 | upload checks (magic bytes, size, rename) | P2 |
| SEC-B7 | secrets from env, not hard-coded | P1 | SEC-B15 | audit log for security actions | P3 |
| SEC-B8 | `.env` ignored, `.env.example` documents keys | P1 | | | |

## Other areas
| ID | Check | Sev | Source |
| --- | --- | --- | --- |
| COR-1 | behaviour differs from `docs/features/` or `requirement/<feature>.md` | P2 | docs |
| COR-2 | form can be submitted twice / race between parallel requests | P2 | `project-rules.md › Forms` |
| COR-3 | `params` / `searchParams` used without `await` / hook | P2 | `nextjs-standards.md` 4 |
| STD-1 | API call outside `src/features/<f>/api.ts` → `apiClient` | P3 | `project-rules.md › API client` |
| STD-2 | `'use client'` on a file that needs none, or missing where hooks are used | P3 | `nextjs-standards.md` 1 |
| STD-3 | file naming breaks the Naming table | P4 | `project-rules.md › Naming` |
| STD-4 | relative import instead of `@/`, import order | P4 | `project-rules.md › Imports` |
| STD-5 | form without RHF + `zodResolver` + schema in `schemas.ts` | P3 | `project-rules.md › Forms` |
| STD-6 | Zustand store shape / usage breaks `project-rules.md › State` | P3 | `project-rules.md › State` |
| STD-7 | protected page outside `src/app/(protected)/` or missing from `matcher` | P2 | `nextjs-standards.md` 6, 9 |
| STD-8 | banned pattern (auth library, `middleware.ts`, hard-coded backend URL) | P3 | `project-rules.md › Banned patterns` |
| STD-9 | commented-out / dead code | P4 | `project-rules.md › Banned patterns` |
| STD-10 | request without loading / empty / error state | P3 | `ui-builder.md › States per request` |
| PERF-1 | whole-store Zustand selector | P4 | `project-performance.md` |
| PERF-2 | heavy client import without `next/dynamic` | P3 | `project-performance.md` |
| PERF-3 | duplicate `/users/me` / refresh calls, sequential independent requests | P3 | `project-performance.md` |
| PERF-4 | list > 100 rows without server paging / virtual scroll | P3 | `project-performance.md › Large lists` |
| A11Y-1 | input without visible label / `aria-describedby` / `aria-invalid` | P2 | `accessibility.md` |
| A11Y-2 | action not keyboard reachable (`onClick` on `div`) | P2 | `accessibility.md` |
| A11Y-3 | focus hidden / heading order broken | P3 | `accessibility.md` |
| A11Y-4 | contrast below 4.5:1 (3:1 large / UI) | P3 | `accessibility.md` |
| A11Y-5 | image / icon button without text alternative | P2 | `accessibility.md` |
| A11Y-6 | error / loading not announced | P3 | `accessibility.md` |
| A11Y-7 | ARIA where a native element exists | P4 | `accessibility.md` |
| TST-1 | new / changed logic without a test | P3 | `testing.md` |
| TST-2 | test file not colocated as `<file>.test.ts(x)` | P3 | `testing.md` |
| TST-3 | test only asserts "it renders" | P3 | `testing.md` |
| TST-4 | real network call / API not mocked | P3 | `testing.md` |
| TST-5 | store / mocks not reset between tests | P3 | `testing.md` |
| LINT-1 | `eslint --max-warnings=0` fails on changed lines (incl. limits) | P2 | `lint.md` |
| LINT-2 | type-check or build error | P1 | `lint.md` |
| LINT-3 | reserved: dead-code / duplication tool (not installed) | P3 | — |
| LINT-4 | `eslint-disable` / `@ts-expect-error` without a reason, or `@ts-ignore` | P3 | `lint.md › Disables` |
| DOC-1 | behaviour change with an outdated feature doc | P4 | `docs/features/` |
| DOC-2 | new env var missing from `.env.example` | P3 | `nextjs-standards.md` 15 |
| REL-1 | commit header not Conventional Commits | P4 | `git-release.md` |
| REL-2 | commit header without `ticketPattern` match (off: `null`) | P3 | `git-release.md` |
| REL-3 | branch name does not match `branchPattern` (`main` exempt) | P4 | `git-release.md` |
| ERR-1…8 | fixed table | see file | `error-handling.md › Rule IDs` |

- REL-2 / REL-3 run the same match as `.claude/scripts/check-git-names.mjs`; commits via
  `git log --no-merges --format='%h %s' <range>`; branch checked once per run, skipped in `full <branch>` mode; never fixed by `--fix`.
