# User Login

**Priority:** Mandatory
**PDF reference:** Functional Requirement #2 — "Email + password login. Returns a JWT access token and a refresh token on success." Technical: access token 15 min, refresh token 7 days.

---

## 1. Overview
A registered user logs in with email + password. On success the API issues:
- a **JWT access token** (15 min), and
- a **refresh token** (7 days, opaque random value, stored hashed in DB).

Both are delivered as **httpOnly cookies** (PDF: "httpOnly cookie preferred over localStorage"), so JavaScript in the browser can never read them.

## 2. User story
As a registered user, I want to log in with my email and password so that I can access protected pages.

## 3. Functional requirements
1. Accept `email`, `password`.
2. Look up the user by normalised email via `UsersService.findByEmailWithPassword()` (explicitly selects the `select: false` hash column).
3. If user not found **or** password mismatch → `401 INVALID_CREDENTIALS` with the same message ("Invalid email or password") — do not reveal which part was wrong.
   - When the user is not found, still run a dummy bcrypt compare so response timing does not leak whether the email exists.
4. On success:
   - Sign access JWT: payload `{ sub: user.id, role: user.role }`, `expiresIn: 15m`, secret `JWT_ACCESS_SECRET`, algorithm HS256, plus `iss`/`aud` claims.
   - Generate refresh token: `crypto.randomBytes(64).toString('base64url')`; store **SHA-256 hash** in `refresh_tokens` with `expires_at = now + 7d`, user agent, IP.
   - Set cookies (see §5).
5. Return the user (safe fields only) in the body.
6. *(Bonus)* Failed attempts count toward rate limiting (see `bonus-rate-limiting.md`).

## 4. API contract
`POST /api/auth/login`

Request:
```json
{ "email": "jane@example.com", "password": "Str0ng!Pass" }
```

Success `200 OK` (+ `Set-Cookie` headers):
```json
{
  "success": true,
  "message": "Login successful",
  "data": { "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "emailVerified": false, "createdAt": "…" } }
}
```

Errors:
| Status | code | When |
|---|---|---|
| 400 | BAD_REQUEST | Body missing / malformed |
| 401 | INVALID_CREDENTIALS | Wrong email or password |
| 422 | VALIDATION_ERROR | Email format invalid / password empty |
| 429 | TOO_MANY_REQUESTS | *(Bonus)* too many failed attempts |
| 500 | INTERNAL_ERROR | Unexpected |

## 5. Cookies set on success
| Cookie | Value | Path | Max-Age | Flags |
|---|---|---|---|---|
| `access_token` | JWT | `/` | 15 min | HttpOnly, SameSite=Lax, Secure (prod) |
| `refresh_token` | raw random token | `/api/auth` | 7 days | HttpOnly, SameSite=Strict, Secure (prod) |
| `has_session` | `1` (no secret) | `/` | 7 days | HttpOnly, SameSite=Lax, Secure (prod) |

- `refresh_token` is path-scoped so it is only sent to `/api/auth/*` (refresh, logout) — minimum exposure.
- `has_session` carries no secret; it only lets the Next.js `proxy.ts` do an *optimistic* "is there a session?" check on page navigation (the refresh cookie is not visible on page paths). Real authorization always happens in the backend.
- Cookies are first-party because the Next.js app proxies `/api/*` to this backend (see frontend `token-refresh.md`).

## 6. Validation rules
| Field | Rule |
|---|---|
| email | required, valid email format |
| password | required, non-empty string (no strength rules at login) |

## 7. Security considerations
- Generic error message for wrong email / wrong password.
- Tokens never appear in the JSON body or logs.
- JWT secrets come from env, minimum 32 random bytes; separate secret per token type.
- Each login creates a new refresh-token row (multiple devices supported).

## 8. Acceptance criteria
- [ ] Correct credentials → 200, three cookies set with the flags above, body has user without hash.
- [ ] Wrong password and unknown email return the identical 401 response.
- [ ] A `refresh_tokens` row exists containing only the hash.
- [ ] Access JWT expires after 15 min (verified by decoding `exp`).

## 9. Open questions
- The PDF says login "returns" the tokens; here they are returned via `Set-Cookie` rather than in the body (security trade-off, to be explained in README). Agree?
