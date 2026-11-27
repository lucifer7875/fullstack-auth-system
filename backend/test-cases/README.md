# Backend Test Case Tickets

One file per functionality, named after its requirement doc in `../requirement/`. Each test case is a **ticket** with a unique ID, written so it can be copied straight into Jira / Linear / GitHub Issues.

## Ticket format
```
### TC-BE-<AREA>-<NNN> · <Title>
Type · Priority · Automate · Status
Requirement: link to the requirement section it verifies
Preconditions / Test data / Steps / Expected result
```

## Legend
| Field | Values |
|---|---|
| **Type** | `Unit` (Jest, service/guard with mocks) · `E2E` (Jest + Supertest against full `AppModule` + test DB) · `Manual` (checked by hand / CLI) |
| **Priority** | `P1` must pass before submission (mandatory PDF requirement) · `P2` should pass (quality/hardening) · `P3` bonus feature |
| **Automate** | `Yes` = must exist as an automated Jest test · `No` = manual check |
| **Status** | `To Do` → `In Progress` → `Pass` / `Fail` / `Blocked` |

## Common preconditions (apply to every E2E ticket)
- Test DB `auth_db_test` migrated; all tables truncated before each test.
- App booted with `createTestApp()` (same global pipes, filters, guards, prefix as `main.ts`).
- Default test user, when "registered user" is mentioned: `{ name: "Jane Doe", email: "jane@example.com", password: "Str0ng!Pass" }`.

## Index
| File | Area code | Tickets | P1 | P2 | P3 |
|---|---|---|---|---|---|
| [user-registration.md](user-registration.md) | REG | 10 | 6 | 4 | 0 |
| [user-login.md](user-login.md) | LOGIN | 10 | 7 | 3 | 0 |
| [token-refresh.md](token-refresh.md) | REF | 9 | 6 | 3 | 0 |
| [logout.md](logout.md) | OUT | 6 | 4 | 2 | 0 |
| [auth-guard.md](auth-guard.md) | GUARD | 8 | 5 | 3 | 0 |
| [user-profile.md](user-profile.md) | PROF | 4 | 3 | 1 | 0 |
| [api-standards.md](api-standards.md) | API | 7 | 4 | 3 | 0 |
| [database-schema.md](database-schema.md) | DB | 6 | 4 | 2 | 0 |
| [code-quality-setup.md](code-quality-setup.md) | SETUP | 6 | 5 | 1 | 0 |
| [bonus-password-reset.md](bonus-password-reset.md) | RST | 7 | 0 | 0 | 7 |
| [bonus-role-based-access.md](bonus-role-based-access.md) | RBAC | 6 | 0 | 0 | 6 |
| [bonus-rate-limiting.md](bonus-rate-limiting.md) | RATE | 5 | 0 | 0 | 5 |
| [bonus-email-verification.md](bonus-email-verification.md) | VER | 7 | 0 | 0 | 7 |

## Minimum automated set for submission
The PDF asks for **≥ 3 meaningful backend tests**. These five P1 tickets cover real auth scenarios and are the minimum to automate first:

| Ticket | Scenario |
|---|---|
| TC-BE-REG-001 | Register stores a bcrypt hash, never the plain password |
| TC-BE-REG-002 | Duplicate email (any case) → 409 |
| TC-BE-LOGIN-001 | Login sets httpOnly access + refresh cookies |
| TC-BE-LOGIN-003 | Wrong password and unknown email give identical 401 |
| TC-BE-OUT-003 | **Refresh after logout → 401** (PDF requirement #4) |

Then the rest of P1, then P2, then P3 for any bonus feature that is built.
