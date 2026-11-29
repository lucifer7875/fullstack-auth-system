# User profile and dashboard

Updated: 2026-11-29

## Overview
`/dashboard` greets the user; `/profile` shows name, email, member-since date, role and email status from a fresh `GET /users/me`. Both are protected pages.

## Why
Spec: `requirement/user-profile.md`, `protected-routes.md`.

## How it works
- `ProfileContent` loads with `useRemote(getCurrentUser)` on every visit (not just the cached store value), then updates the store.
- States: spinner while loading; error alert with "Retry"; ready card.
- "Member since" is formatted by `formatDate` (`Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })`, e.g. "27 November 2026").
- Unverified email shows "Not verified" and a "Resend link" button (see `email-verification.md`).
- Read-only; editing the profile is out of scope.

## API
| Call | Auth | Notes |
| --- | --- | --- |
| `GET /api/users/me` | access cookie | refreshed transparently by `apiClient` |

## Files
- `src/app/(protected)/{dashboard,profile}/page.tsx`
- `src/features/users/components/{DashboardContent,ProfileContent}.tsx`, `src/features/users/format.ts`
- `src/lib/use-remote.ts`

## Testing
- `src/features/users/components/UsersPages.test.tsx` (TC-FE-PROF: fresh fetch + formatted date, resend for unverified, error then Retry).

## Changelog
- 2026-11-29: first version.
