# Project docs
Read this first. Before changing code, open the feature doc for the area you touch.
## Features
| Feature | Doc | Updated | Summary |
| --- | --- | --- | --- |
| Common (envelope, errors) | [common](features/common.md) | 2026-11-29 | Response envelope, error codes, global HTTP setup |
| Database | [database](features/database.md) | 2026-11-29 | PostgreSQL, TypeORM, migrations, seed |
| Users | [users](features/users.md) | 2026-11-29 | Users module, entity, service, response DTO |
| Authentication | [auth](features/auth.md) | 2026-11-29 | Register, login, refresh rotation, logout with httpOnly cookies |
| Auth guard | [auth-guard](features/auth-guard.md) | 2026-11-29 | Global JWT guard, `@Public`, `@Roles`, `@CurrentUser` |
| User profile | [user-profile](features/user-profile.md) | 2026-11-29 | `GET /users/me` |
| Mail (SMTP) | [mail](features/mail.md) | 2026-11-29 | Real SMTP sending via nodemailer |
| Password reset | [password-reset](features/password-reset.md) | 2026-11-29 | Forgot / reset password (bonus) |
| Email verification | [email-verification](features/email-verification.md) | 2026-11-29 | Verification link, resend, restricted routes (bonus) |
| Role-based access | [role-based-access](features/role-based-access.md) | 2026-11-29 | Admin role and paginated user list (bonus) |
| Rate limiting | [rate-limiting](features/rate-limiting.md) | 2026-11-29 | Failed-login limiter and request throttling (bonus) |
## Code reviews
Open issues across reviews: [code-review/open-issues.md](code-review/open-issues.md)
| Date | Target | Verdict | P1/P2/P3/P4 | Fixed / Open / New | Tokens | Report |
| --- | --- | --- | --- | --- | --- | --- |
