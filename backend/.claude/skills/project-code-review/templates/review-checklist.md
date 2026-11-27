# Review checklist (auth-backend)

Each check: fixed ID + fixed severity. IDs never change or get reused; new checks take the next free number. Details live in the linked guideline file (`../../code-guidelines/templates/`).

## Security — `security-checklist.md` A (backend-relevant: cookies, CORS, redirects in mail links)
| ID | Check | Sev |
| --- | --- | --- |
| SEC-A1 | Query / path params validated (type, length, allowed values) | P3 |
| SEC-A2 | No user value in raw HTML output / `eval` | P1 |
| SEC-A3 | Redirect / link targets allowlisted (`APP_URL` only) | P2 |
| SEC-A4 | No secrets / tokens / PII in query strings (except one-time links per requirement) | P2 |
| SEC-A5 | UI guards not trusted; server enforces authz | P3 |
| SEC-A6 | Raw HTML sanitized | P1 |
| SEC-A7 | User URLs in `href` / `src` validated | P2 |
| SEC-A8 | `rel="noopener noreferrer"` on `target="_blank"` | P4 |
| SEC-A9 | Client rules mirrored on backend | P3 |
| SEC-A10 | File type + size re-checked on backend | P2 |
| SEC-A11 | No secrets in public env / client code | P1 |
| SEC-A12 | Auth tokens in `HttpOnly`, `Secure`, `SameSite` cookies | P2 |
| SEC-A13 | Tokens cleared on logout (cookies cleared + DB revoked) | P2 |
| SEC-A14 | CSRF: `SameSite` + path-scoped cookies; no exemption without reason | P2 |
| SEC-A15 | Third-party scripts pinned + SRI | P3 |
| SEC-A16 | CSP via `helmet()` without `unsafe-inline` / `unsafe-eval` | P3 |
| SEC-A17 | No sensitive data in console output | P3 |

## Security — `security-checklist.md` B
| ID | Check | Sev |
| --- | --- | --- |
| SEC-B1 | Every input via class-validator DTO; unknown fields rejected | P2 |
| SEC-B2 | Max lengths, ranges, enums; body size limited | P2 |
| SEC-B3 | Endpoint authenticated unless `@Public()` on purpose | P1 |
| SEC-B4 | Ownership checked (no IDOR) | P1 |
| SEC-B5 | Roles from server-side user, never client flags | P1 |
| SEC-B6 | JWT: signature, expiry, HS256 only; short-lived access token | P1 |
| SEC-B7 | No hard-coded / committed secrets | P1 |
| SEC-B8 | `.env*` ignored; `.env.example` + `.env.test.example` updated | P2 |
| SEC-B9 | No stack trace / SQL / path in error responses | P2 |
| SEC-B10 | Rate limit on login, register, refresh, reset, resend | P2 |
| SEC-B11 | CORS only `CLIENT_ORIGIN`, never `*` with credentials | P2 |
| SEC-B12 | Outbound requests from user input protected against SSRF | P1 |
| SEC-B13 | No user input to shell / `child_process` | P1 |
| SEC-B14 | Uploads checked by content, size, renamed, outside web root | P2 |
| SEC-B15 | Security actions written to an audit log without sensitive values | P3 |

## Database — `security-checklist.md` C1 + C5 (PostgreSQL)
| ID | Check | Sev |
| --- | --- | --- |
| C1-1 | No interpolated values in SQL / QueryBuilder strings | P1 |
| C1-2 | `query()` / raw escape hatches use parameters | P1 |
| C1-3 | Dynamic identifiers (`orderBy`, columns) via allowlist | P1 |
| C1-4 | `LIKE` input escapes `%` and `_` | P3 |
| C1-5 | App DB user least privilege | P2 |
| C1-6 | Migrations contain no real data / credentials | P1 |
| C5-1 | Connection settings from env (`DB_*`) | P1 |
| C5-2 | Passwords bcrypt-hashed (`BCRYPT_ROUNDS`) | P1 |
| C5-3 | Token columns stored hashed (SHA-256) | P2 |
| C5-4 | Queries scoped to the current user id | P1 |
| C5-5 | Max page size enforced (100) | P2 |

## Other areas
| ID | Check | Sev | Rule file |
| --- | --- | --- | --- |
| COR-1 | Logic produces the result the requirement states | P2 | `requirement/<feature>.md` |
| COR-2 | Null / not-found paths handled (no `undefined` access) | P2 | `nestjs-standards.md` |
| COR-3 | Multi-row writes that must succeed together run in one transaction | P2 | `project-performance.md` |
| COR-4 | Migration is reversible (`down`) and loses no data | P1 | `nestjs-standards.md` › Entities |
| PERF-1 | No query inside a loop (N+1) | P3 | `project-performance.md` |
| PERF-2 | Index for every hot-path `WHERE` column | P3 | `project-performance.md` |
| PERF-3 | No sync bcrypt / sync I/O in request path | P3 | `project-performance.md` |
| PERF-4 | Collection endpoint paginates server-side (`take` set) | P3 | `project-performance.md` › Large lists |
| TST-1 | New / changed code has tests | P3 | `testing.md` |
| TST-2 | Test file inside the recorded layout | P3 | `testing.md` › Layout |
| TST-3 | Test file covers the required case list | P3 | `testing.md` › Every test file covers |
| TST-4 | External services mocked; e2e uses `setupApp` | P3 | `testing.md` |
| TST-5 | No `.only` / `.skip` / `xit` left | P3 | `testing.md` |
| STD-1 | Layer rules (controller / service / repository) kept | P3 | `nestjs-standards.md` › Layers |
| STD-2 | No other module's repository injected; no circular import | P3 | `nestjs-standards.md` › Modules |
| STD-3 | Env read via `ConfigService`; new var in `EnvironmentVariables` + examples | P3 | `nestjs-standards.md` › DI |
| STD-4 | Controller / route has `@ApiTags`, `@ApiOperation`, `@ResponseMessage` | P3 | `nestjs-standards.md` › Controllers |
| STD-5 | Naming + file placement per `project-rules.md` | P4 | `project-rules.md` |
| STD-6 | No banned pattern (`project-rules.md` › Banned) | P3 | `project-rules.md` |
| STD-7 | `eslint-disable` only per line with a `--` reason | P3 | `lint.md` |
| LINT-1 | Lint gate fails on changed lines (incl. complexity 10, function 60, depth 3, params 4, file 300, unused) | P2 | `lint.md` |
| LINT-2 | Type-check / build error | P1 | `lint.md` |
| DOC-1 | Feature behaviour changed, `docs/features/<feature>.md` not updated | P4 | `/feature-docs` |
| DOC-2 | Endpoint list in `requirement/api-standards.md` §2 out of date | P4 | `api-design.md` |
| DOC-3 | README setup / env steps out of date | P4 | `requirement/code-quality-setup.md` §4 |
| REL-1 | Commit header not Conventional Commits | P4 | `git-release.md` |
| REL-2 | `package.json` changed without `package-lock.json` | P3 | `git-release.md` |
| REL-3 | Dependency not pinned exact | P3 | `git-release.md` |
| REL-4 | Branch name does not match `branchPattern` (not in `exemptBranches`) — Location `branch <name>`, ID `branch › REL-4` | P4 | `git-release.md` |

## API + errors
- `API-1…9` with severities: table in `api-design.md` › Rule IDs.
- `ERR-1…7` with severities: table in `error-handling.md` › Rule IDs.
- Ticket check (commit headers): off (`ticketPattern: null`) — no rule.
