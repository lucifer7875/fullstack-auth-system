# Frontend Test Case Tickets

One file per functionality, named after its requirement doc in `../requirement/`. Each test case is a **ticket** with a unique ID, written so it can be copied straight into Jira / Linear / GitHub Issues.

## Ticket format
```
### TC-FE-<AREA>-<NNN> · <Title>
Type · Priority · Automate · Status
Requirement link / Preconditions / Test data / Steps / Expected result
```

## Legend
| Field | Values |
|---|---|
| **Type** | `Unit` (Jest + React Testing Library, API mocked) · `Manual` (in the browser against the real backend) |
| **Priority** | `P1` must pass before submission (mandatory PDF requirement) · `P2` should pass (quality/UX) · `P3` bonus feature |
| **Automate** | `Yes` = must exist as an automated Jest test · `No` = manual check |
| **Status** | `To Do` → `In Progress` → `Pass` / `Fail` / `Blocked` |

## Common setup (automated tickets)
- Jest via `next/jest`, `jsdom` environment (node env for `proxy.ts` / API client).
- `next/navigation` router mocked; `useAuthStore` reset between tests.
- API mocked with `jest.mock('@/features/auth/api')` or MSW.

## Index
| File | Area code | Tickets | P1 | P2 | P3 |
|---|---|---|---|---|---|
| [user-registration.md](user-registration.md) | REG | 8 | 5 | 3 | 0 |
| [user-login.md](user-login.md) | LOGIN | 8 | 6 | 2 | 0 |
| [token-refresh.md](token-refresh.md) | REF | 8 | 6 | 2 | 0 |
| [logout.md](logout.md) | OUT | 5 | 4 | 1 | 0 |
| [protected-routes.md](protected-routes.md) | ROUTE | 8 | 6 | 2 | 0 |
| [user-profile.md](user-profile.md) | PROF | 4 | 2 | 2 | 0 |
| [state-management.md](state-management.md) | STATE | 6 | 5 | 1 | 0 |
| [forms-validation-ux.md](forms-validation-ux.md) | FORM | 5 | 2 | 3 | 0 |
| [code-quality.md](code-quality.md) | SETUP | 6 | 5 | 1 | 0 |
| [bonus-password-reset.md](bonus-password-reset.md) | RST | 5 | 0 | 0 | 5 |
| [bonus-role-based-access.md](bonus-role-based-access.md) | RBAC | 6 | 0 | 0 | 6 |
| [bonus-rate-limiting.md](bonus-rate-limiting.md) | RATE | 3 | 0 | 0 | 3 |
| [bonus-email-verification.md](bonus-email-verification.md) | VER | 6 | 0 | 0 | 6 |

## Minimum automated set for submission
These P1 tickets cover the auth behaviour the PDF evaluates under **Frontend Integration** ("protected routes work, token refresh handled transparently, error states shown"):

| Ticket | Scenario |
|---|---|
| TC-FE-LOGIN-002 | Wrong credentials → "Invalid email or password" |
| TC-FE-ROUTE-001 | `proxy.ts` redirects anonymous users to login |
| TC-FE-ROUTE-004 | `<AuthGuard>` redirects and never renders protected content |
| TC-FE-REF-001 | Expired token refreshed and request retried transparently |
| TC-FE-REF-003 | Parallel 401s trigger only one refresh |

Then the rest of P1 (including the **manual** browser checks before submission), then P2, then P3 for any bonus feature built.
