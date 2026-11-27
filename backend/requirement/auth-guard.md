# Auth Guard (Protecting API Endpoints)

**Priority:** Mandatory (roles guard is Optional — bonus RBAC)
**PDF reference:** Supports Functional Requirements #5 and #6 (protected pages need protected APIs); Evaluation → Security

---

## 1. Overview
NestJS **guards** + **decorators** protect endpoints. The JWT guard is registered **globally** (`APP_GUARD`), so every route is protected by default and must explicitly opt out with `@Public()`.

| Piece | Type | Priority |
|---|---|---|
| `JwtAuthGuard` | Guard (global) — verifies access JWT | Mandatory |
| `@Public()` | Decorator — skip auth for a route | Mandatory |
| `@CurrentUser()` | Param decorator — injects `{ id, role }` | Mandatory |
| `RolesGuard` + `@Roles('admin')` | Guard + decorator | Optional (bonus RBAC) |
| `EmailVerifiedGuard` | Guard | Optional (bonus email verification) |

Implemented with `@nestjs/jwt` directly (no Passport) — small, explicit code that shows the auth fundamentals the PDF asks for.

## 2. `JwtAuthGuard` behaviour
1. If the handler/class has `@Public()` metadata (read via `Reflector`) → allow.
2. Read token from the `access_token` cookie; also accept `Authorization: Bearer <token>` (for Swagger UI / Postman — documented).
3. Missing → `401 UNAUTHENTICATED` ("Please log in").
4. `JwtService.verifyAsync(token, { secret, algorithms: ['HS256'], issuer, audience })`:
   - `TokenExpiredError` → `401 TOKEN_EXPIRED`;
   - any other error → `401 INVALID_TOKEN`.
5. Attach `request.user = { id: payload.sub, role: payload.role }`.
6. No DB call per request (stateless access token by design); endpoints that need fresh data load the user themselves.

## 3. `RolesGuard` *(bonus)*
- Reads `@Roles(...)` metadata; if present and `request.user.role` not included → `403 FORBIDDEN`.
- Registered globally after `JwtAuthGuard`, so it only runs for authenticated requests.

## 4. `EmailVerifiedGuard` *(bonus)*
- Applied to selected routes; user's `emailVerifiedAt` is null → `403 EMAIL_NOT_VERIFIED`.

## 5. Usage
```ts
@Public()
@Post('login')
login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) { … }

@Get('me')
getMe(@CurrentUser() user: AuthUser) { … }                 // protected by global guard

@Roles('admin')
@Get()
list(@Query() query: ListUsersQueryDto) { … }              // bonus
```

## 6. Error responses
| Status | code | Meaning for frontend |
|---|---|---|
| 401 | UNAUTHENTICATED | No session → refresh, else go to login |
| 401 | TOKEN_EXPIRED | Call `/api/auth/refresh`, then retry once |
| 401 | INVALID_TOKEN | Tampered token → go to login |
| 403 | FORBIDDEN | Logged in, wrong role |
| 403 | EMAIL_NOT_VERIFIED | Show "verify your email" message |

## 7. Acceptance criteria
- [ ] A new controller route without `@Public()` is protected automatically.
- [ ] No cookie → 401 UNAUTHENTICATED; expired → 401 TOKEN_EXPIRED; tampered → 401 INVALID_TOKEN.
- [ ] Tokens signed with another algorithm / `alg: none` are rejected.
- [ ] *(Bonus)* `user` role on an `@Roles('admin')` route → 403.
