# UI builder — auth-frontend

Sources: `code` = `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css` · `req` =
`requirement/forms-validation-ux.md`, `architecture-app-router.md` · design search: ui-ux-pro-max.

## Design search
- Run ui-ux-pro-max with this project's stack only:
  `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<keyword>" --stack nextjs`
- The PDF grades code, not design: basic, clean, responsive Tailwind UI (req §5). No UI kit, no icon library installed.

## Page structure
- Page root is one `<main>` with a single `<h1>`; centred column pattern from `src/app/page.tsx`:
  - ✅ `<main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-3 px-4">`
  - ❌ `<div>` root with two `<h1>`
- Protected pages share the nav bar (with the logout button) from `src/app/(protected)/layout.tsx` (req `logout.md`).
- Auth forms: one card, max width `max-w-md` (`proposed — confirm`), labels above inputs, form-level `<Alert>` above the fields.

## Design tokens (Tailwind 4 defaults; no custom theme in `globals.css`)
| Token | Value | Source |
| --- | --- | --- |
| Page background / text | `bg-white` / `text-slate-900` | code `layout.tsx` |
| Secondary text | `text-slate-600` | code `page.tsx` |
| Font | `font-sans` (system stack, no Google Fonts — offline builds) | code + `STACK.md` |
| Heading | `text-3xl font-semibold tracking-tight` | code `page.tsx` |
| Spacing | `gap-3`, `px-4` | code `page.tsx` |
| Primary / danger colours | `TODO: confirm` (none used yet) | — |
- New tokens go into `src/app/globals.css` under `@theme`; no hex values inline in `className`.
  - ✅ `className="text-slate-600"`
  - ❌ `style={{ color: '#475569' }}`

## Reuse first (req `code-quality.md` §4)
| Need | Component (planned path) |
| --- | --- |
| Button with loading state | `src/components/ui/Button.tsx` (`loading` prop → spinner + verb, disabled) |
| Label + input + error text | `src/components/forms/FormField.tsx` |
| Form-level message | `src/components/ui/Alert.tsx` (`role="alert"`) |
| Spinner | `src/components/ui/Spinner.tsx` |
- Search `src/components/` before creating a component; a second copy of the same markup → extract it.

## States per request (every API call has all four)
| State | UI | Source |
| --- | --- | --- |
| Loading | button spinner + verb ("Logging in…"); full-page `<Spinner>` while `bootstrap()` runs; `loading.tsx` / skeletons on data pages | req §4 |
| Error | mapped message (`error-handling.md`) in `<Alert>` or on the field | req §3 |
| Empty | text that says what is missing + next action (admin user list: "No users yet.") (`proposed — confirm`) | — |
| Success | rendered data, or redirect (`router.replace`) | req |
- ✅ `{isSubmitting ? 'Logging in…' : 'Log in'}`
- ❌ a submit button that stays enabled with no feedback while the request runs
- Missing state → STD-10 (P3).

## Copy
- Sentence case for buttons and headings; buttons are verbs: "Log in", "Create account", "Log out".
- Error copy comes only from the `error-handling.md › Safe user messages` table.

## Motion
- Only `transition-colors` / `animate-spin` (spinner); respect `motion-reduce:` variants for any new animation (`proposed — confirm`).

## Responsive
- Mobile first: base classes for 360 px, `sm:` / `md:` for larger; no horizontal scroll at 320 px.
