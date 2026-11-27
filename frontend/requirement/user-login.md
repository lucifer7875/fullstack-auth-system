# User Login (Page)

**Priority:** Mandatory
**PDF reference:** Functional Requirement #2; Technical → httpOnly cookies, form library, loading states, error messages like "Invalid email or password"

---

## 1. Overview
`/login` page. Calls `POST /api/auth/login`. The backend sets httpOnly cookies; the frontend only stores the returned **user object** in the Zustand store.

## 2. User story
As a registered user, I want to log in and be taken to the page I was trying to reach.

## 3. Functional requirements
1. Fields: **Email**, **Password**; React Hook Form + Zod.
2. Submit → `POST /api/auth/login`; button disabled with "Logging in…" spinner.
3. On **200**:
   - `authStore.setUser(data.user)` (status → `authenticated`);
   - redirect to the `next` query param if it is a **safe internal path** (starts with `/`, not `//`), otherwise `/dashboard`.
4. On **401 INVALID_CREDENTIALS**: form-level alert **"Invalid email or password"**; password field cleared and focused.
5. On **422**: inline field errors.
6. On **429** *(bonus)*: alert "Too many failed attempts. Please try again in 15 minutes." and disable submit until `Retry-After` passes (optional).
7. On network / 500: "Something went wrong. Please try again."
8. Show contextual alerts from query params:
   - `?registered=1` → "Account created. Please log in."
   - `?expired=1` → "Your session has expired. Please log in again."
   - `?reset=1` *(bonus)* → "Password updated. Please log in."
9. Links: "Create an account" → `/register`; *(bonus)* "Forgot password?" → `/forgot-password`.

## 4. UI states
Idle → Submitting (spinner, disabled) → Success (redirect) | Error (alert, stay on page).

## 5. Validation rules
| Field | Rule | Message |
|---|---|---|
| email | required, valid email | "Enter a valid email address" |
| password | required | "Password is required" |

## 6. Security considerations
- Tokens are never visible to the frontend code (httpOnly cookies, not in the response body).
- Open-redirect protection on `next`.
- `autoComplete="email"` / `"current-password"`.

## 7. Acceptance criteria
- [ ] Correct credentials → redirected to `/dashboard` (or `next`), user shown in nav.
- [ ] Wrong credentials → "Invalid email or password", no redirect.
- [ ] `localStorage` and `sessionStorage` contain no token or user data after login.
- [ ] `?next=https://evil.com` is ignored.
