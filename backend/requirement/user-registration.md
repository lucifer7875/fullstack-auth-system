# User Registration

**Priority:** Mandatory
**PDF reference:** Functional Requirement #1 — "Name, email, password. Email must be unique. Password must be hashed (bcrypt or argon2) — never stored in plain text."

---

## 1. Overview
A visitor creates an account with name, email and password. The password is hashed with **bcrypt** before it reaches the database.

## 2. User story
As a new visitor, I want to register with my name, email and password so that I can log in and access protected pages.

## 3. Functional requirements
1. Accept `name`, `email`, `password`.
2. Normalise email (trim + lower-case) before checking uniqueness.
3. If the email exists → `409 EMAIL_ALREADY_EXISTS`.
4. Hash the password with bcrypt (cost factor **12**, configurable via env `BCRYPT_ROUNDS`).
5. Create the user with `role = 'user'` (bonus RBAC) and `email_verified_at = NULL` (bonus verification).
6. Return the created user (safe fields only). **Do not log the user in automatically** — the frontend redirects to the login page (keeps flows simple; see open questions).
7. *(Bonus)* If email verification is enabled, generate a verification token and log the link (see `bonus-email-verification.md`).

## 4. API contract
`POST /api/auth/register`

Request:
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "Str0ng!Pass" }
```

Success `201 Created`:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": { "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "createdAt": "2026-11-27T10:00:00.000Z" } }
}
```

Errors:
| Status | code | When |
|---|---|---|
| 400 | BAD_REQUEST | Body missing / malformed JSON |
| 409 | EMAIL_ALREADY_EXISTS | Email already registered |
| 422 | VALIDATION_ERROR | Field rules broken (all field errors listed) |
| 500 | INTERNAL_ERROR | Unexpected error |

## 5. Validation rules
| Field | Rule |
|---|---|
| name | required, string, trimmed, 2–100 chars |
| email | required, valid email format, max 255 chars |
| password | required, 8–72 chars (bcrypt's 72-byte limit), at least 1 upper-case, 1 lower-case, 1 digit |

## 6. Security considerations
- Plain password never logged, never stored, never returned.
- Uniqueness also enforced by the DB unique index — handle the race condition by mapping the unique-constraint error to `409`.
- Response excludes `passwordHash`.

## 7. Acceptance criteria
- [ ] Valid input → 201 and the row exists with a bcrypt hash (`$2b$…`).
- [ ] Same email again (any letter case) → 409.
- [ ] Short / weak password or invalid email → 422 with field-level details.
- [ ] Response body contains no password or hash.

## 8. Open questions
- Auto-login after registration, or redirect to login? (Proposed: redirect to login.)
