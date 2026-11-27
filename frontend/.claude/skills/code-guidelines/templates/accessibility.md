# Accessibility — WCAG 2.2 AA

Sources: `code` = `src/app/layout.tsx`, `src/app/page.test.tsx` · `req` = `requirement/forms-validation-ux.md` §2, §6 ·
lint: `jsx-a11y` subset from `eslint-config-next`. Rule IDs from `review-checklist.md`.

## Document
- `<html lang="en">` stays in `src/app/layout.tsx` (code); every page sets a `metadata.title`.
- One `<h1>` per page; headings do not skip levels (A11Y-3).
  - ✅ `<h1 className="text-3xl …">Auth System</h1>` (code `page.tsx`)
  - ❌ `<h1>` then `<h4>`

## Labels and form errors (A11Y-1, req §2)
- Every input has a visible `<label htmlFor>`; placeholder is never the only label.
- Error text has an `id`, the input references it with `aria-describedby` and sets `aria-invalid` when invalid.
  - ✅ `<input id="email" aria-invalid={!!errors.email} aria-describedby="email-error" />`
  - ❌ `<input placeholder="Email" />` with a red border as the only error signal
- Required fields say so in the label text or with `aria-required`.

## Keyboard (A11Y-2, req §6)
- Every action is a `<button>` or `<Link>`; no `onClick` on `<div>` / `<span>`.
  - ✅ `<button type="button" onClick={logout}>Log out</button>`
  - ❌ `<div onClick={logout}>Log out</div>`
- Tab order follows visual order; Enter submits forms (`<button type="submit">` inside `<form>`).
- No positive `tabIndex`.

## Focus (A11Y-3)
- Focus stays visible: never `outline-none` without a `focus-visible:ring-*` replacement.
  - ✅ `className="focus-visible:ring-2 focus-visible:ring-slate-900"`
  - ❌ `className="outline-none"`
- After a failed submit, focus moves to the first invalid field (RHF `shouldFocusError`, default `true` — keep it).

## Contrast (A11Y-4)
- Text ≥ 4.5:1, large text and UI borders ≥ 3:1. `text-slate-600` on `bg-white` passes (code); `text-slate-400`
  on white fails for body text.

## Images and icons (A11Y-5)
- `next/image` always has `alt`; decorative images use `alt=""`; icon-only buttons have `aria-label`.
  - ✅ `<button aria-label="Show password">`
  - ❌ `<button><EyeIcon /></button>`

## Live regions (A11Y-6)
- Form-level errors use `<Alert role="alert">` (req §2.5); loading text uses `aria-live="polite"` or `aria-busy`.
- Spinners have a text alternative: `<span className="sr-only">Loading…</span>`.

## ARIA last (A11Y-7)
- Use the native element first; ARIA only when no native element fits.
  - ✅ `<nav>` · ❌ `<div role="navigation">`

## Testing
- Query by role and accessible name in tests, as `src/app/page.test.tsx` does:
  `screen.getByRole('heading', { level: 1, name: 'Auth System' })`. A role query that can't find the element = a11y bug.
