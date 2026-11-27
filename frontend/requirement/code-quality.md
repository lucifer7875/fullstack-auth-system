# Code Quality & Project Setup (Frontend)

**Priority:** Mandatory
**PDF reference:** Technical → TypeScript; Code Quality & Project Setup (ESLint, .env.example, README); Evaluation → Code Quality (25%)

---

## 1. TypeScript
- `strict: true`, `noUncheckedIndexedAccess: true`; no `any` (ESLint rule enforced).
- Shared types (`PublicUser`, `ApiSuccess<T>`, `ApiError`) in `src/types/api.ts`, matching the backend response shape.
- Path alias `@/*` → `src/*`.

## 2. Linting & formatting
- **ESLint** flat config (`eslint.config.mjs`) with `eslint-config-next` (core-web-vitals + typescript) and `eslint-config-prettier`.
- Next.js 16 removed `next lint` → run ESLint CLI directly: `npm run lint` = `eslint .`.
- Prettier (+ `prettier-plugin-tailwindcss` for class ordering).
- `npm run typecheck` = `tsc --noEmit`.
- Lint + typecheck must pass with zero errors.

## 3. Environment variables
`.env.local` is git-ignored; **`.env.example`** committed:

| Variable | Example | Purpose |
|---|---|---|
| `BACKEND_URL` | http://localhost:4000 | Target of the `/api/*` rewrite (server-side only, not exposed to the browser) |

No `NEXT_PUBLIC_*` secrets — nothing sensitive is ever bundled into client JS.

## 4. Conventions
- Components: PascalCase files; hooks `useXxx`; one component per file.
- No dead code, no commented-out code, no `console.log`.
- API calls only via `features/*/api.ts` → `lib/api-client.ts`; components never call `fetch`/`axios` directly.
- DRY: shared `<FormField>`, `<Alert>`, `<Button loading>` components.

## 5. README (frontend section of the root README)
1. Prerequisites: Node.js 24 LTS or newer (26 LTS recommended); backend running.
2. `cp .env.example .env.local`.
3. `npm install` → `npm run dev` → open http://localhost:3000.
4. `npm test`, `npm run lint`, `npm run typecheck`.
5. Decisions: App Router, httpOnly cookies + `/api` rewrite, `proxy.ts` + layout guard, Zustand without persistence, no NextAuth (PDF: show understanding of auth fundamentals).

## 6. Not in scope
- Docker (project decision), Storybook, i18n, E2E tests (Playwright could be added later).

## 7. Acceptance criteria
- [ ] `npm run lint` and `npm run typecheck` → 0 errors.
- [ ] Fresh clone runs by following the README only.
