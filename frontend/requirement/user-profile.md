# User Profile Page

**Priority:** Mandatory
**PDF reference:** Functional Requirement #6 — "A protected page showing the logged-in user's name, email, and account creation date."

---

## 1. Overview
`/profile` (under `(protected)/`) shows the current user's details from `GET /api/users/me`.

## 2. Functional requirements
1. Fetch fresh data from `GET /api/users/me` on page load (do not rely only on cached store data — profile should be current).
2. Display:
   | Label | Value |
   |---|---|
   | Name | `user.name` |
   | Email | `user.email` |
   | Member since | `user.createdAt` formatted with `Intl.DateTimeFormat` (e.g. "27 November 2026") |
   | Role *(bonus)* | badge "Admin" / "User" |
   | Email status *(bonus)* | "Verified" / "Not verified" + "Resend link" button |
3. Loading → skeleton/spinner card; error → "Could not load your profile. Retry" button.
4. Expired access token is refreshed transparently by the API client (see `token-refresh.md`).
5. Read-only — editing profile is out of scope.

## 3. Acceptance criteria
- [ ] Shows correct name, email and formatted creation date for the logged-in user.
- [ ] Anonymous access redirects to login (see `protected-routes.md`).
- [ ] Loading and error states are visible and friendly.
