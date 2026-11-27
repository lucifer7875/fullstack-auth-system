# Transparent Token Refresh

**Priority:** Mandatory
**PDF reference:** Functional Requirement #3; Evaluation → Frontend Integration ("token refresh handled transparently")

---

## 1. Overview
The access token lives 15 minutes. When an API call fails because it expired, the frontend silently calls `POST /api/auth/refresh` and retries the original request — the user never notices. This logic lives **only** in `lib/api-client.ts` (Axios response interceptor).

## 2. Functional requirements
1. Axios instance: `baseURL: '/api'` (same origin via Next.js rewrite), `withCredentials: true`.
2. Response interceptor on **401**:
   - If `error.code` is `'TOKEN_EXPIRED'` or `'UNAUTHENTICATED'` (the browser drops the access cookie when its 15-min Max-Age ends, so an expired session usually arrives as `UNAUTHENTICATED`), **and** the request is not itself `/auth/refresh`, `/auth/login` or `/auth/logout`, **and** it has not been retried yet (`_retry` flag):
     1. call `/auth/refresh`;
     2. on success → update `authStore.setUser(data.user)` and **retry the original request once**;
     3. on failure → `authStore.clear()` and redirect to `/login?expired=1&next=<current path>`.
3. **Single-flight refresh:** if several requests fail at the same time, only **one** refresh call is made; the others wait on the same promise, then retry. (Prevents refresh-token rotation from invalidating parallel refreshes.)
4. Other 401 codes (`INVALID_TOKEN`) → clear store and redirect to login.
5. Non-401 errors are passed through unchanged to the caller (forms map them to messages).
6. App start / page reload: the protected layout calls `GET /api/users/me`; if the access cookie expired, the interceptor refreshes transparently — the user stays logged in across reloads for up to 7 days.

## 3. Sequence
```
GET /api/users/me ──▶ 401 TOKEN_EXPIRED
        │
        ▼
POST /api/auth/refresh ──▶ 200 (new cookies set by backend)
        │
        ▼
retry GET /api/users/me ──▶ 200 ──▶ component renders data
```

## 4. Security considerations
- Refresh token cookie is httpOnly and path-scoped to `/api/auth` → JS can't read it; the browser attaches it automatically.
- Retry is limited to one attempt → no infinite loops.
- No token is ever written to localStorage / sessionStorage / Zustand.

## 5. Acceptance criteria
- [ ] With an expired access cookie, visiting `/profile` shows data without a login prompt.
- [ ] Two simultaneous expired requests trigger exactly **one** `/auth/refresh` call (unit-tested).
- [ ] When refresh fails, user lands on `/login?expired=1` with the session-expired message.
