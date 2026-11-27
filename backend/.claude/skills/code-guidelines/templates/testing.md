# Testing (auth-backend)

Runner: Jest 30 + ts-jest + `@nestjs/testing` + Supertest. Spec: `requirement/testing.md`; test tickets: `test-cases/<feature>.md` (source of truth for scenarios).

## Commands (always through npm — Nest 12 is ESM-only, the scripts add `--experimental-vm-modules`)
| Command | Runs |
| --- | --- |
| `npm test` | unit specs `src/**/*.spec.ts` (`jest.config.js`, rootDir `src`) |
| `npm test -- src/modules/<feature>` | unit specs of one module |
| `npm run test:e2e` | `test/*.e2e-spec.ts` (`test/jest-e2e.config.js`, `--runInBand`, needs `.env.test` + `auth_db_test`) |
| `npm run test:cov` | unit + coverage → `coverage/` |
- ❌ `npx jest` → fails with "Must use import to load ES Module".
- Baseline 2026-11-27: 3 suites, 21 tests passing (unit) · e2e `test/health.e2e-spec.ts`.
- Coverage target: `TODO: confirm` (no threshold in `jest.config.js`).

## Layout (recorded — the project's own layout wins over a `__tests__/` folder)
Source: `jest.config.js` (`testRegex: '.*\\.spec\\.ts$'`), `test/jest-e2e.config.js`, `requirement/testing.md` §1.
```
src/modules/<module>/
├── <module>.controller.ts · <module>.service.ts · dto/ · entities/ · guards/
├── <module>.service.spec.ts         # business logic, repositories / other services mocked
├── <module>.controller.spec.ts      # only when the controller has logic beyond one service call
└── guards/<name>.guard.spec.ts      # guard decisions (expired token, @Public route)
src/common/**/<file>.spec.ts         # filters, interceptors, utils (e.g. all-exceptions.filter.spec.ts)
test/
├── <module>.e2e-spec.ts             # HTTP via supertest: status codes + envelope + DB state
└── helpers/                         # ONLY shared helpers (createTestApp, DB truncate, factories) — no specs
```
- Real modules: `health` → `test/health.e2e-spec.ts`; planned `auth`, `users`, `mail` follow the same tree.
- A cross-module flow (refresh after logout) goes in the module that owns it: `test/auth.e2e-spec.ts`.
- E2E apps call `setupApp(app, { clientOrigin })` — never re-create pipes / filters by hand. (`code`)
  ✅ `setupApp(app, { clientOrigin: CLIENT_ORIGIN });` ❌ `app.useGlobalPipes(new ValidationPipe())` in a spec
- Every new / changed endpoint or service function adds / updates tests in this layout in the same change.

## Every test file covers (skip only what does not apply)
- `describe('<Class or module> › <method | METHOD /api/path>')`; test names `should <result> when <condition>`; Arrange-Act-Assert.
  ✅ `it('should return 409 EMAIL_ALREADY_EXISTS when the email exists in another case')`
  ❌ `it('works')`
- Happy path: status code + envelope (`success`, `message`, `data`) + DB state after writes (e.g. stored hash ≠ plain password).
- Validation: missing / wrong type / too long / unknown field (`role`) → 422 `VALIDATION_ERROR` with `details`; malformed JSON → 400.
- Auth: no cookie → 401 · wrong role → 403 · another user's resource → 403/404.
- Not found → 404 · duplicate → 409 · empty list · `limit=500` → 422.
- Security: `' OR 1=1 --` as email / password is treated as data (401 / 422, never 500) · extra field `isAdmin` / `role` rejected.
- Cookies: `Set-Cookie` has `HttpOnly`, path scope, `SameSite`; tokens never in the JSON body.
- External services (mail) mocked — never called for real.
- Isolated: own data, tables truncated in `beforeEach` / `afterAll`, `app.close()` in `afterAll`, no order dependence.

## Unit test pattern
```ts
const moduleRef = await Test.createTestingModule({
  providers: [AuthService, { provide: UsersService, useValue: { findByEmail: jest.fn() } }],
}).compile();
```
- Mock repositories with `getRepositoryToken(Entity)`; never connect to PostgreSQL in a unit spec.

## Must-have scenarios
- Mandatory for submission: `requirement/testing.md` §2 rows 1, 2, 4, 5, 8 (register, duplicate email, login cookies, identical 401s, refresh after logout → 401).
