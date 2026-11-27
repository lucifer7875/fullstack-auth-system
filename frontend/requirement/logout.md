# Logout

**Priority:** Mandatory
**PDF reference:** Functional Requirement #4

---

## 1. Overview
A "Log out" button in the protected layout's nav bar. Calls `POST /api/auth/logout` (backend revokes the refresh token and clears cookies), then clears client state and redirects to `/login`.

## 2. Functional requirements
1. Button visible on every protected page (in `(protected)/layout.tsx` nav).
2. On click: button disabled + "Logging out…".
3. Call `POST /api/auth/logout`.
4. **Regardless of the result** (even network error): `authStore.clear()` and `router.replace('/login')` — the user must never be stuck "half logged in".
5. After logout, pressing the browser **Back** button must not show protected content: `proxy.ts` redirects (no `has_session` cookie) and the layout guard sees `unauthenticated`.
6. Logout in one tab: other open tabs discover it on their next API call (401 → refresh fails → login). *(Optional improvement: `BroadcastChannel('auth')` to log out all tabs instantly.)*

## 3. Acceptance criteria
- [ ] After logout, `/dashboard` and `/profile` redirect to `/login`.
- [ ] Back button after logout does not show protected data.
- [ ] Zustand store is reset (user = null, status = unauthenticated).
- [ ] A subsequent `/api/auth/refresh` fails (verified via backend test).
