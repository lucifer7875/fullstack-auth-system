# Rate limiting (bonus)

Updated: 2026-11-29

## Overview
Two layers protect login and other sensitive routes from brute force.

## Why
Spec: `requirement/bonus-rate-limiting.md`.

## How it works
- Failed-login limiter (`LoginAttemptsService`): counts failures per `ip:email` (default 5 per 15 min), checked before the password and reset on success; over the limit → 429 `TOO_MANY_REQUESTS` with `Retry-After`. In memory, so one instance only.
- Throttler (`@nestjs/throttler`): global 120 requests/minute/IP; `login` 20 per 15 min; `register`, `forgot-password`, `resend-verification` 10 per hour.
- Behind a proxy set `TRUST_PROXY=true`, otherwise every client shares the proxy IP.

## Configuration
`LOGIN_MAX_ATTEMPTS`, `LOGIN_WINDOW_MINUTES`, `RATE_LIMIT_ENABLED` (throttler only; off in `.env.test`), `TRUST_PROXY`.

## Files
`src/modules/auth/login-attempts.service.ts`, `src/app.module.ts` (ThrottlerModule), `src/common/filters/all-exceptions.filter.ts`

## Testing
`login-attempts.service.spec.ts`, `test/rate-limiting.e2e-spec.ts`.

## Limitations
Multiple instances need a shared store such as Redis; not built.

## Changelog
- 2026-11-29: first version.
