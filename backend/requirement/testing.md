# Backend Testing

**Priority:** Mandatory
**PDF reference:** Code Quality → "Write at least 3 unit or integration tests for the backend (auth endpoints or service layer)"; Evaluation → Testing (10%) — "covering a real auth scenario", not just "it renders".

---

## 1. Overview
- Framework: **Jest** (explicitly configured; not Vitest) + **Supertest**.
- **Unit tests** (`*.spec.ts` next to the code): services tested through `Test.createTestingModule` with mocked repositories / services.
- **E2E / integration tests** (`test/*.e2e-spec.ts`): boot the full `AppModule` (same global pipes, filters, guards as `main.ts`), call it via `supertest(app.getHttpServer())`, against a real **PostgreSQL test database** (`DB_NAME_TEST`), tables truncated between tests.
- A shared `createTestApp()` helper applies the same global config as `main.ts` so tests exercise the real behaviour.

> **Detailed test-case tickets** (IDs, steps, expected results, priority) live in [../test-cases/](../test-cases/README.md). The table below is the summary; the tickets are the source of truth.

## 2. Required test scenarios (exceeds the PDF's 3)
| # | Type | Scenario | Expected |
|---|---|---|---|
| 1 | E2E | Register a new user | 201, DB stores bcrypt hash (not plain password), no hash in response |
| 2 | E2E | Register with existing email (different letter case) | 409 EMAIL_ALREADY_EXISTS |
| 3 | E2E | Register with invalid body / extra `role` field | 422 with field `details` |
| 4 | E2E | Login with correct credentials | 200, `access_token` + `refresh_token` cookies with HttpOnly |
| 5 | E2E | Login wrong password vs unknown email | both 401 with identical body |
| 6 | E2E | `GET /api/users/me` without / with cookie | 401 / 200 |
| 7 | E2E | Refresh with valid token | 200, new cookies, old token revoked in DB |
| 8 | E2E | **Refresh after logout** | 401 — core PDF requirement #4 |
| 9 | E2E | Re-use of a rotated refresh token | 401 and all user tokens revoked |
| 10 | Unit | `AuthService.login` with wrong password | throws `UnauthorizedException` (INVALID_CREDENTIALS) |
| 11 | Unit | `TokenService.rotate` | revokes old, links `replacedById`, returns new token |
| 12 | Unit | `JwtAuthGuard` with expired token / `@Public()` route | 401 TOKEN_EXPIRED / allowed |
| 13 | E2E *(bonus)* | `user` calls `GET /api/users` | 403 |
| 14 | E2E *(bonus)* | 6th failed login in window | 429 |

Must-have for submission: **1, 2, 4, 5, 8**.

## 3. Setup requirements
- `.env.test` (committed as `.env.test.example`, no real secrets; `DB_NAME` must end in `_test`).
- Jest configs: `jest.config.js` (unit, `src/**/*.spec.ts`) and `test/jest-e2e.config.js` (e2e, `test/*.e2e-spec.ts`); `ts-jest` transform; `--runInBand` for e2e (shared DB).
- Always run through the npm scripts: Nest 12 is ESM-only, so they launch Jest with `node --experimental-vm-modules` (see `../STACK.md`).
- `setupApp()` in `src/app.setup.ts` applies the same global pipes, filters and middleware as `main.ts`; e2e tests call it instead of re-creating that setup.
- Global setup runs migrations on the test DB; teardown closes the DataSource.
- Scripts: `npm test`, `npm run test:e2e`, `npm run test:cov`.

## 4. Acceptance criteria
- [ ] `npm test` and `npm run test:e2e` pass on a fresh clone after following the README.
- [ ] The five must-have scenarios exist.
- [ ] Tests are independent (order does not matter).
