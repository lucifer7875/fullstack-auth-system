# User Registration (Page)

**Priority:** Mandatory
**PDF reference:** Functional Requirement #1; Technical → "Use a form library … for login and registration forms with proper validation"

---

## 1. Overview
`/register` page with a form for name, email, password and confirm password. Calls `POST /api/auth/register` (see `backend/requirement/user-registration.md`).

## 2. User story
As a new visitor, I want a simple sign-up form that tells me clearly what is wrong if my input is invalid.

## 3. Functional requirements
1. Fields: **Name**, **Email**, **Password**, **Confirm password** (confirm is client-side only, not sent).
2. Client validation with Zod (same rules as backend) via React Hook Form; errors shown under each field on blur and on submit.
3. On submit: button disabled + spinner text "Creating account…"; inputs read-only.
4. On **201**: redirect to `/login?registered=1`; login page shows a success alert "Account created. Please log in."
   - *(Bonus email verification)* alert text: "Account created. Check the server log for your verification link, then log in."
5. On **409**: show error under the email field — "An account with this email already exists."
6. On **422**: map each `details[].field` to the matching input via `setError`.
7. On network / **500**: form-level alert "Something went wrong. Please try again."
8. Link to `/login` ("Already have an account? Log in").
9. Already logged-in user visiting `/register` → redirected to `/dashboard` (handled by `proxy.ts`).

## 4. UI states
| State | UI |
|---|---|
| Idle | Empty form, submit enabled |
| Invalid | Inline field errors, submit allowed (re-validates) |
| Submitting | Button disabled + spinner, no double submit |
| Error | Field or form-level message, form values kept (password fields cleared) |
| Success | Redirect to login |

## 5. Validation rules (mirror backend)
| Field | Rule | Message |
|---|---|---|
| name | 2–100 chars | "Name must be at least 2 characters" |
| email | valid email | "Enter a valid email address" |
| password | 8–72 chars, upper + lower + digit | "Password must be 8+ characters with upper-case, lower-case and a number" |
| confirmPassword | equals password | "Passwords do not match" |

## 6. Security considerations
- Password inputs use `type="password"` and `autoComplete="new-password"`.
- Nothing from the form is stored in localStorage / Zustand.

## 7. Acceptance criteria
- [ ] Invalid input shows inline errors without calling the API.
- [ ] Duplicate email shows the 409 message under the email field.
- [ ] Successful registration lands on `/login` with the success alert.
- [ ] Button cannot be double-clicked into two requests.
