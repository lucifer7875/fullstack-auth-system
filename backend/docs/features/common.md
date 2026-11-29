# Response envelope and errors

Updated: 2026-11-29

## Overview
Every response, success or error, has one fixed shape. Controllers return data or throw; they never build envelopes.

## Why
The frontend switches on stable `error.code` values and shows `message` to users. Spec: `requirement/api-standards.md`.

## How it works
- `TransformResponseInterceptor` wraps results in `{ success: true, message, data }`; `@ResponseMessage('…')` sets the message, `data` is `null` when nothing is returned.
- `AllExceptionsFilter` turns any thrown value into `{ success: false, error: { code, message, details? } }`. 5xx errors are logged but only a generic message is returned.
- `ValidationPipe` (whitelist, forbidNonWhitelisted, transform) answers 422 `VALIDATION_ERROR` with `details: [{ field, message }]`; unknown fields such as `role` are rejected.
- A 429 body may carry `retryAfter` (seconds); the filter sends it as the `Retry-After` header.
- `setupApp()` (`src/app.setup.ts`) applies prefix `/api`, helmet, cookie-parser, CORS (`CLIENT_ORIGIN` only), pipe, filter, interceptor; `TRUST_PROXY` enables `trust proxy`.

## Usage
```json
{ "success": true, "message": "Login successful", "data": { "user": { "id": "…" } } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Some fields are invalid", "details": [{ "field": "email", "message": "Must be a valid email address" }] } }
```

## Configuration
`CLIENT_ORIGIN`, `TRUST_PROXY`.

## API
Codes (`ErrorCode`): BAD_REQUEST 400 · VALIDATION_ERROR 422 · UNAUTHENTICATED / TOKEN_EXPIRED / INVALID_TOKEN / INVALID_CREDENTIALS / INVALID_REFRESH_TOKEN 401 · FORBIDDEN / EMAIL_NOT_VERIFIED 403 · NOT_FOUND 404 · EMAIL_ALREADY_EXISTS / CONFLICT 409 · INVALID_OR_EXPIRED_TOKEN 400 · TOO_MANY_REQUESTS 429 · INTERNAL_ERROR 500.

## Files
`src/common/{constants/error-codes.ts,filters/all-exceptions.filter.ts,interceptors/transform-response.interceptor.ts,utils/validation-exception.factory.ts}`, `src/app.setup.ts`

## Security
No stack traces or SQL errors reach the client; passwords and tokens are never logged.

## Testing
`all-exceptions.filter.spec.ts`, `test/health.e2e-spec.ts`.

## Changelog
- 2026-11-29: `Retry-After` support, `TRUST_PROXY`.
