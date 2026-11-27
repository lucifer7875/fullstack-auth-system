# Forms, Validation, Loading & Error UX

**Priority:** Mandatory
**PDF reference:** Technical → "Use a form library or controlled components … with proper validation", "Show loading states and user-friendly error messages"; Evaluation → "error states shown to user"

---

## 1. Overview
All forms use **React Hook Form + Zod** (`@hookform/resolvers/zod`). Zod schemas live in `features/auth/schemas.ts` and mirror the backend rules, so users get instant feedback and the backend remains the final check.

## 2. Form conventions
1. `mode: 'onTouched'` — validate on blur, then on change.
2. Every input has a visible `<label>`, error text linked with `aria-describedby`, and `aria-invalid` when invalid.
3. Submit button shows spinner + verb ("Logging in…") and is disabled while `isSubmitting`.
4. Server field errors (422 `details`) are mapped to fields with `setError(field, { message })`.
5. Server form-level errors appear in a single `<Alert role="alert">` above the form.
6. Password fields are cleared after a failed submit.

## 3. Error → message mapping (`lib/errors.ts`)
| API result | Message shown |
|---|---|
| 401 INVALID_CREDENTIALS | "Invalid email or password" |
| 409 EMAIL_ALREADY_EXISTS | "An account with this email already exists." (on email field) |
| 422 VALIDATION_ERROR | Per-field messages from `details` |
| 403 FORBIDDEN | "You don't have permission to do that." |
| 403 EMAIL_NOT_VERIFIED *(bonus)* | "Please verify your email to access this page." |
| 429 TOO_MANY_REQUESTS *(bonus)* | "Too many attempts. Please try again later." |
| 400 INVALID_OR_EXPIRED_TOKEN *(bonus)* | "This link is invalid or has expired." |
| 500 / network error | "Something went wrong. Please try again." |

Raw server errors, stack traces or status codes are never shown to the user.

## 4. Loading states
- Buttons: inline spinner while submitting.
- Protected layout: full-page spinner while `bootstrap()` runs.
- Data pages: `loading.tsx` / skeleton cards.
- Route-level `error.tsx` for unexpected render errors with a "Try again" button.

## 5. UI
Basic, clean, responsive layout with **Tailwind CSS** — the PDF evaluates code, not design.

## 6. Acceptance criteria
- [ ] Every form shows inline validation without hitting the API.
- [ ] Every error in the table above renders the listed message.
- [ ] No form can be submitted twice concurrently.
- [ ] Forms are keyboard-accessible (Tab order, Enter submits).
