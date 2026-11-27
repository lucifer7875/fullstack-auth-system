# Logout

**Priority:** Mandatory
**PDF reference:** Functional Requirement #4 — "Invalidate the refresh token on logout. The user should not be able to refresh after logging out."

---

## 1. Overview
Logout revokes the current refresh token in the database and clears all auth cookies. After this, `POST /api/auth/refresh` with that token must fail.

## 2. User story
As a logged-in user, I want to log out so that nobody using this browser can continue my session.

## 3. Functional requirements
1. Read `refresh_token` cookie.
2. If present and found in DB → set `revoked_at = now` (idempotent: already revoked is fine).
3. Clear `access_token`, `refresh_token`, `has_session` cookies (same name, path and flags they were set with, `Max-Age=0`).
4. Always return `200` — logout is idempotent; a missing/unknown cookie still results in a "logged out" state.
5. The already-issued access JWT remains technically valid until its 15-min expiry (stateless); this is accepted and documented. Its cookie is removed, so the browser no longer sends it.
6. *(Optional extension)* `POST /api/auth/logout-all` revokes every refresh token of the user — not required by the PDF.

## 4. API contract
`POST /api/auth/logout` — no body.

Success `200 OK`:
```json
{ "success": true, "message": "Logged out successfully", "data": null }
```

Errors: `500 INTERNAL_ERROR` only (unexpected DB failure).

> POST (not GET) so it cannot be triggered by a link/image (CSRF-safe and semantically a state change).

## 5. Security considerations
- Revocation is server-side (DB), not just client-side cookie deletion — this is what the PDF evaluates under "refresh token invalidation".
- Short access-token lifetime (15 min) bounds the window in which a copied access token still works.

## 6. Acceptance criteria
- [ ] After logout, the refresh-token row has `revoked_at` set.
- [ ] `Set-Cookie` headers clear all three cookies.
- [ ] Calling `/api/auth/refresh` with the old refresh token → 401.
- [ ] Calling logout twice → both 200.
