# User Profile (Current User)

**Priority:** Mandatory
**PDF reference:** Functional Requirement #6 — "A protected page showing the logged-in user's name, email, and account creation date."

---

## 1. Overview
Returns the profile of the currently authenticated user. Used by the frontend profile page and to restore the session (hydrate global state) when the app loads.

## 2. User story
As a logged-in user, I want to see my name, email and the date I created my account.

## 3. Functional requirements
1. Protected by the global `JwtAuthGuard` (see `auth-guard.md`); user id from `@CurrentUser()`.
2. `UsersService.findById(id)` — `passwordHash` is `select: false`, so it is never loaded.
3. If the user no longer exists (deleted) → `401 UNAUTHENTICATED`.
4. Return only safe fields.

## 4. API contract
`GET /api/users/me`

Success `200 OK`:
```json
{
  "success": true,
  "message": "Profile fetched",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user",
      "emailVerified": false,
      "createdAt": "2026-11-27T10:00:00.000Z"
    }
  }
}
```
- `createdAt` is ISO-8601 UTC; the frontend formats it for display.
- `role` and `emailVerified` are included for the bonus features (harmless if bonus not built).

Errors:
| Status | code | When |
|---|---|---|
| 401 | UNAUTHENTICATED / TOKEN_EXPIRED / INVALID_TOKEN | Not logged in / token problems |
| 500 | INTERNAL_ERROR | Unexpected |

## 5. Security considerations
- A single `UserResponseDto.from(user)` mapper (in `UsersModule`) is used by every endpoint that returns a user → no accidental leak of `passwordHash`.

## 6. Acceptance criteria
- [ ] Logged-in request → 200 with name, email, createdAt.
- [ ] No cookie → 401.
- [ ] Response never contains `password` / `passwordHash`.

## 7. Open questions
- Profile editing (change name / password) is **out of scope** — the PDF only asks for display.
