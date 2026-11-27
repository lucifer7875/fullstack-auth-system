# Testing — auth-frontend

Sources: `code` = `jest.config.mjs`, `jest.setup.ts`, `src/app/page.test.tsx`, `src/lib/api-client.test.ts` ·
`req` = `requirement/testing.md` + tickets in `test-cases/` (the source of truth for scenarios).

## Commands
| Task | Command |
| --- | --- |
| All tests | `npm test` |
| Watch | `npm run test:watch` |
| Coverage | `npm run test:cov` |
| One file / related | `npx jest src/lib/api-client.test.ts` · `npx jest --findRelatedTests <files>` |
- Baseline 2026-11-27: 2 suites, 4 tests, all passing.
- Coverage target: `TODO: confirm` (no `coverageThreshold` in `jest.config.mjs`). `collectCoverageFrom`: `src/**/*.{ts,tsx}`.

## Setup (code)
- Jest 30 via `next/jest` (SWC, CSS mocks, `@/` alias); default env `jest-environment-jsdom`; `jest.setup.ts` loads
  `@testing-library/jest-dom`.
- `proxy.ts` and API-client interceptor tests run in node: first line `/** @jest-environment node */` (req §1).
- `BACKEND_URL` defaults to `http://localhost:4000` in `jest.config.mjs`; tests never reach a backend.

## Location and naming
- Test file sits beside the source as `<file>.test.ts(x)` (TST-2).
  - ✅ `src/lib/api-client.test.ts` next to `src/lib/api-client.ts` (code)
  - ❌ `src/__tests__/api-client.ts`
- `describe('<Component | module | function>')`, test names state behaviour (code):
  - ✅ `it('sends cookies with every request so the httpOnly auth cookies reach the backend', …)`
  - ❌ `it('works', …)`
- Arrange → Act → Assert, separated by a blank line (code `page.test.tsx`).
- A `TC-FE-<AREA>-<NNN>` ticket with `Automate: Yes` is named in its test: `it('TC-FE-LOGIN-002: shows … when …')` (`proposed — confirm`).

## Must-test list (req §2; must-have = 2, 4, 5)
| # | Target (file) | Scenario |
| --- | --- | --- |
| 1 | login form | empty / invalid email → inline errors, API not called |
| 2 | login form | 401 `INVALID_CREDENTIALS` → "Invalid email or password" alert |
| 3 | register form | 409 → duplicate message on the email field |
| 4 | `<AuthGuard>` | status `unauthenticated` → `router.replace('/login?next=…')`, children not rendered |
| 5 | `src/lib/api-client.ts` | two parallel 401 `TOKEN_EXPIRED` → exactly one `/auth/refresh`, both retried |
| 6 | `src/lib/api-client.ts` | refresh fails → store cleared, redirect `/login?expired=1` |
| 7 | `src/proxy.ts` | `/profile` without `has_session` → redirect `/login?next=/profile` |
| 8 | `src/store/auth-store.ts` | `setUser` / `clear` status transitions |
- New or changed logic in `src/features/`, `src/lib/`, `src/store/`, `src/proxy.ts` or a form → a test in the same change (TST-1).
- A test that only checks "it renders" doesn't count (TST-3, req §4). `src/app/page.test.tsx` is the toolchain smoke test.

## Queries and interaction
- Query by role + accessible name; `getByTestId` only when no role exists.
  - ✅ `screen.getByRole('button', { name: 'Log in' })`
  - ❌ `container.querySelector('.btn')`
- Interact with `@testing-library/user-event` (`const user = userEvent.setup(); await user.click(…)`), not `fireEvent`.

## Mocking
- API: `jest.mock('@/features/auth/api')` for components; interceptor tests mock the adapter or use MSW (not installed —
  adding it needs approval) (TST-4). No real network.
  - ✅ `jest.mocked(login).mockRejectedValue(axiosError(401, 'INVALID_CREDENTIALS'))`
  - ❌ a test that calls `http://localhost:4000`
- Router: `jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }), … }))`.
- Store: reset between tests — `beforeEach(() => useAuthStore.setState(initialState))` (TST-5).
