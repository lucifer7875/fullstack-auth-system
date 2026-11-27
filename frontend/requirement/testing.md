# Frontend Testing

**Priority:** Mandatory (project decision; the PDF's minimum test requirement is backend-only)
**PDF reference:** Evaluation → Testing — "meaningful tests, not just 'it renders'"

---

## 1. Overview
- **Jest** (configured through `next/jest`, which wires SWC transforms, CSS/image mocks and `.env` loading) + **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom`.
- Environment: `jest-environment-jsdom` for components; `node` for `proxy.ts` and the API client.
- API mocked at the module boundary (`jest.mock('@/lib/api-client')`) or with **MSW** for interceptor tests.

> **Detailed test-case tickets** (IDs, steps, expected results, priority) live in [../test-cases/](../test-cases/README.md). The table below is the summary; the tickets are the source of truth.

## 2. Test scenarios
| # | Target | Scenario | Expected |
|---|---|---|---|
| 1 | Login form | Submit empty / invalid email | Inline errors, API not called |
| 2 | Login form | API returns 401 INVALID_CREDENTIALS | "Invalid email or password" alert shown |
| 3 | Register form | API returns 409 | Email field shows duplicate message |
| 4 | `<AuthGuard>` | Store `unauthenticated` | `router.replace('/login?next=…')` called, children not rendered |
| 5 | API client | Two parallel requests get 401 TOKEN_EXPIRED | Exactly one `/auth/refresh` call, both requests retried |
| 6 | API client | Refresh fails | Store cleared, redirect to `/login?expired=1` |
| 7 | `proxy.ts` | `/profile` without `has_session` cookie | Redirect response to `/login?next=/profile` |
| 8 | Auth store | `setUser` / `clear` | Status transitions correct |

Must-have: **2, 4, 5** (real auth behaviour).

## 3. Scripts
- `npm test`, `npm run test:watch`, `npm run test:coverage`.

## 4. Acceptance criteria
- [ ] `npm test` passes on a fresh clone.
- [ ] No test only checks "component renders".
