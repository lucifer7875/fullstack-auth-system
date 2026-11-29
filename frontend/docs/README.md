# Project docs
Read this first. Before changing code, open the feature doc for the area you touch.
## Features
| Feature | Doc | Updated | Summary |
| --- | --- | --- | --- |
| Auth client | [auth-client](features/auth-client.md) | 2026-11-29 | Login, register, logout and the Axios client with single-flight token refresh |
| Protected routes | [protected-routes](features/protected-routes.md) | 2026-11-29 | `proxy.ts` cookie check plus the `<AuthGuard>` layout guard |
| State management | [state-management](features/state-management.md) | 2026-11-29 | Zustand auth store (no persistence, idempotent bootstrap) |
| User profile | [user-profile](features/user-profile.md) | 2026-11-29 | Dashboard and profile pages from `GET /users/me` |
| Password reset | [password-reset](features/password-reset.md) | 2026-11-29 | Forgot / reset password pages (bonus) |
| Email verification | [email-verification](features/email-verification.md) | 2026-11-29 | Verify page, resend link and unverified banner (bonus) |
| Role-based access | [role-based-access](features/role-based-access.md) | 2026-11-29 | Admin-only paginated user list (bonus) |
| Rate-limit feedback | [rate-limiting](features/rate-limiting.md) | 2026-11-29 | Clear 429 messages with Retry-After countdown (bonus) |
## Code reviews
Open issues across reviews: [code-review/open-issues.md](code-review/open-issues.md)
| Date | Target | Verdict | P1/P2/P3/P4 | Fixed / Open / New | Tokens | Report |
| --- | --- | --- | --- | --- | --- | --- |
