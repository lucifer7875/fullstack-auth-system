# Current user profile

Updated: 2026-11-29

## Overview
`GET /api/users/me` returns the logged-in user; the web app uses it for the profile page and to restore the session on load.

## Why
Spec: `requirement/user-profile.md`.

## How it works
The global guard supplies `{ id, role }`; `UsersController.getMe` loads the user and maps it with `UserResponseDto.from`. A deleted account answers 401 `UNAUTHENTICATED`.

## Usage
```bash
curl -b jar localhost:4000/api/users/me
# { "success": true, "message": "Profile fetched", "data": { "user": { "id": "…", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "emailVerified": false, "createdAt": "…" } } }
```

## API
`GET /api/users/me` · access token · 200 · 401 UNAUTHENTICATED / TOKEN_EXPIRED / INVALID_TOKEN

## Files
`src/modules/users/users.controller.ts`, `dto/user-response.dto.ts`

## Testing
`test/auth.e2e-spec.ts` (profile, Bearer fallback, 401 cases).

## Limitations
Read only; editing the profile is out of scope.

## Changelog
- 2026-11-29: first version.
