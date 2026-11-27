# Token Refresh

**Priority:** Mandatory
**PDF reference:** Functional Requirement #3 — "Endpoint to issue a new access token using a valid refresh token, without requiring the user to log in again." Technical: "Store refresh tokens in the database — not just stateless JWT."

---

## 1. Overview
When the 15-minute access token expires, the frontend calls this endpoint. If the refresh token cookie is valid, the API issues a new access token **and rotates** the refresh token (old one revoked, new one issued). The user stays logged in for up to 7 days of inactivity without re-entering credentials.

## 2. User story
As a logged-in user, I want my session to continue seamlessly after my access token expires so that I am not asked to log in every 15 minutes.

## 3. Functional requirements
1. Read `refresh_token` from cookies. Missing → `401 UNAUTHENTICATED`.
2. Hash it (SHA-256) and find the DB row.
3. Reject with `401 INVALID_REFRESH_TOKEN` if: not found, `expires_at` passed, or `revoked_at` set.
4. **Reuse detection:** if the token is found but already revoked **and** has `replaced_by_id` (i.e. it was rotated earlier), treat it as stolen → revoke **all** active refresh tokens of that user, clear cookies, return 401.
5. On success, in **one DB transaction**:
   - mark the old row `revoked_at = now`, `replaced_by_id = new.id`;
   - insert a new refresh-token row (new random token, `expires_at = now + 7d`).
6. Sign a new access JWT (15 min) with the user's current `role` (re-read from DB so role changes apply).
7. Set new `access_token`, `refresh_token`, `has_session` cookies (same flags as login).
8. Return the current user (lets the frontend re-hydrate state in the same call).

## 4. API contract
`POST /api/auth/refresh` — no body; uses the `refresh_token` cookie.

Success `200 OK` (+ `Set-Cookie`):
```json
{ "success": true, "message": "Token refreshed", "data": { "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "createdAt": "…" } } }
```

Errors:
| Status | code | When |
|---|---|---|
| 401 | UNAUTHENTICATED | No refresh cookie |
| 401 | INVALID_REFRESH_TOKEN | Unknown, expired, revoked, or reused token (cookies cleared) |
| 500 | INTERNAL_ERROR | Unexpected |

## 5. Security considerations
- Refresh token is opaque (not a JWT) and only its hash is stored → a DB leak does not expose usable tokens.
- Rotation + reuse detection limits damage from a stolen refresh token.
- Cookie path `/api/auth` + `SameSite=Strict` → the browser never attaches it to other requests or cross-site requests (CSRF mitigation).
- On any 401 from this endpoint the API clears all auth cookies.

## 6. Acceptance criteria
- [ ] Valid refresh cookie → 200, new access + refresh cookies, old DB row revoked and linked to the new one.
- [ ] Re-using the old (rotated) refresh token → 401 and **all** user's tokens revoked.
- [ ] Refresh after logout → 401 (covered by a test, see `testing.md`).
- [ ] Expired refresh token → 401.

## 7. Open questions
- Keep reuse detection (recommended), or simple rotation only to reduce scope?
