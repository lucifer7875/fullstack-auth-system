# Frontend Tech Stack

> Versions researched on **2026-11-27**. Patch/minor numbers move quickly — confirm with `npm view <package> version` at setup time and pin exact versions (commit `package-lock.json`).

## 1. Summary
| Concern | Choice |
|---|---|
| Runtime | Node.js (LTS) |
| Framework | **Next.js 16 — App Router** |
| UI library | React 19 |
| Language | TypeScript (strict) |
| Global state | Zustand (no persistence) |
| Forms + validation | React Hook Form + Zod (`@hookform/resolvers`) |
| HTTP client | Axios (single instance with refresh interceptor) |
| Route protection | `proxy.ts` (Next.js 16) + `(protected)` layout guard |
| Styling | Tailwind CSS (basic, clean UI) |
| Testing | Jest (via `next/jest`) + React Testing Library |
| Lint / format | ESLint (flat config, `eslint-config-next`) + Prettier |
| Auth library | **None** — no NextAuth (PDF: show auth fundamentals) |
| Containers | **None** — Docker not used (project decision) |

## 2. Versions, LTS & end of support

### Runtime & framework
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **Node.js** | Runtime for Next.js dev/build | 26.x | **26.x — Active LTS** (since 2026-10-28); setup verified on 24 | 26 → **2029-04-30** · 24 (Maint. LTS) → 2028-04-30 · 22 (Maint. LTS) → 2027-04-30 | Next.js 16 needs Node ≥ 20.9. Same version as backend. `engines` is `>=24`; 26 LTS is the recommended target. |
| **Next.js** | React framework | 16.3.x | **16.x — Active LTS** | 16.x → Active LTS until Next 17 ships, then Maintenance LTS until **~2027-10-21** (2 yrs from 16.0) · 15.x → Maintenance ended 2026-10-21 (one unconfirmed source says security fixes extended to 2027-01-31) | 16.0 released 2025-10-21. Turbopack is default; `middleware.ts` renamed `proxy.ts`; `next lint` removed. |
| **React** / react-dom | UI library | 19.3.x | **19.x** | No formal EOL; latest major supported | Use the version Next.js 16 pins / peers. |
| **TypeScript** | Type safety | 7.0.2 (Go-native compiler, Jul 2026) | **6.0.x** (pinned 6.0.3) | No formal EOL | TS 7.0 lacks the full programmatic API until 7.1; typescript-eslint and some Jest transforms depend on it. Move to 7.x once 7.1 lands and tooling supports it. |

### Libraries
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **Zustand** | Global auth state | 5.x | **5.x** | — | PDF requirement. No `persist` middleware. |
| **React Hook Form** | Form state | 7.x (7.8x) | **7.x** | — | v8 exists only as beta — don't use. |
| @hookform/resolvers | RHF ↔ Zod bridge | 7.x | 7.x | — | |
| **Zod** | Schema validation | 4.x | **4.x** | — | Backend uses class-validator DTOs with the same rules. |
| **Axios** | HTTP client + interceptor | 1.x | 1.x (pin exact) | — | Pin an exact, audited version and run `npm audit` (Axios was named in a 2026 npm supply-chain report — check the advisory). Fallback: small `fetch` wrapper with the same interceptor logic. |
| **Tailwind CSS** | Styling | 4.x | **4.x** | — | CSS-first config; via `@tailwindcss/postcss`. |

### Tooling
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **Jest** | Test runner | 30.4.x | **30.x** | Only latest major maintained | Configured with `next/jest`. |
| jest-environment-jsdom | DOM env for tests | 30.x | 30.x | — | Must match Jest major. |
| React Testing Library | Component tests | 16.x | 16.x | — | + `@testing-library/user-event` 14.x, `@testing-library/jest-dom` 6.x |
| MSW | Mock API for interceptor tests | 2.x | 2.x | — | Optional; `jest.mock` is enough for simple cases. |
| ESLint | Linting | ESLint 9.x (flat config) — see setup notes | 9.x | Only latest major maintained | + `eslint-config-next` 16.x, `eslint-config-prettier` |
| Prettier | Formatting | 3.x | 3.x | — | + `prettier-plugin-tailwindcss` |

> "—" = library has no published LTS/EOL policy; only the latest major/minor receives fixes, so keep it updated.

## 3. Why these choices (for the code walkthrough)
- **Next.js App Router:** route groups + nested layouts give a clean layout guard; `proxy.ts` redirects before render; built-in `loading.tsx` / `error.tsx` for UX states. (Details: `requirement/architecture-app-router.md`.)
- **httpOnly cookies + `/api` rewrite to the NestJS backend:** tokens are never accessible to JavaScript (XSS-safe), cookies are first-party (no cross-site cookie issues), and nothing sensitive goes in localStorage.
- **Zustand without persistence:** minimal boilerplate global store; session is re-hydrated from `/api/users/me`, so no user data is left in browser storage.
- **React Hook Form + Zod:** uncontrolled inputs (fast), schema-based validation shared conceptually with the backend, easy mapping of server 422 errors onto fields.
- **Axios interceptor:** one well-known place for transparent refresh with single-flight protection.
- **No NextAuth:** the PDF explicitly wants to see auth fundamentals implemented by hand.
- **TypeScript 6.x over 7.0:** stability of the lint/test toolchain matters more than compile speed for a 7-day test.

## 4. Sources
- Next.js support policy — https://nextjs.org/support-policy
- Next.js 16 — https://nextjs.org/blog/next-16 · 16.3 — https://nextjs.org/blog/next-16-3
- React 19.3 — https://react.dev/blog/2026/09/09/react-19-3
- TypeScript 7.0 — https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
- Node.js release schedule — https://github.com/nodejs/release#release-schedule
- Jest 30 — https://jestjs.io/blog/2025/06/04/jest-30

## 5. Setup notes
- **ESLint stays on 9.x.** The plugins bundled in `eslint-config-next` (react, import, jsx-a11y) do not accept ESLint 10 yet, so ESLint 9 — which npm now marks as no longer supported — is the highest version that works. Revisit once those plugins add ESLint 10 support.
- **Tailwind via `@tailwindcss/postcss`** (`postcss.config.mjs`), the standard setup that works with Turbopack and webpack. No Google Fonts fetch: the system font stack keeps builds offline-safe.
- **`BACKEND_URL` is required** at build/start (`next.config.ts` fails fast if it is missing or not a valid URL). Next skips `.env.local` under `NODE_ENV=test`, so `jest.config.mjs` supplies a default.
- **Axios is pinned to an exact version**; run `npm audit` after installing (it was named in a 2026 npm supply-chain report).

## 6. Installed versions (setup, 2026-11-27)

Exact versions pinned in `package.json` (installed with exact versions); the lockfile is committed. 

**dependencies**

| Package | Version |
|---|---|
| @hookform/resolvers | 7.0.9 |
| axios | 1.21.1 |
| next | 16.4.6 |
| react | 19.3.1 |
| react-dom | 19.3.1 |
| react-hook-form | 7.92.0 |
| zod | 4.6.7 |
| zustand | 5.1.0 |

**devDependencies**

| Package | Version |
|---|---|
| @tailwindcss/postcss | 4.3.5 |
| @testing-library/dom | 10.4.2 |
| @testing-library/jest-dom | 8.0.0 |
| @testing-library/react | 16.3.3 |
| @testing-library/user-event | 14.6.13 |
| @types/jest | 30.0.0 |
| @types/node | 24.19.4 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |
| eslint | 9.39.5 |
| eslint-config-next | 16.4.6 |
| eslint-config-prettier | 10.1.8 |
| jest | 30.5.2 |
| jest-environment-jsdom | 30.5.2 |
| prettier | 3.10.1 |
| prettier-plugin-tailwindcss | 0.8.1 |
| tailwindcss | 4.3.5 |
| typescript | 6.0.3 |
