# Backend Tech Stack

> Versions researched on **2026-11-27**. Patch/minor numbers move quickly — confirm with `npm view <package> version` (and `node -v`, `psql --version`) at setup time and pin exact versions (commit `package-lock.json`).

## 1. Summary
| Layer | Choice |
|---|---|
| Runtime | Node.js (LTS) |
| Framework | **NestJS 12 — Modular Monolith** (feature modules: Auth, Users, Health, Mail*) |
| Language | TypeScript (strict), CommonJS output |
| Database | PostgreSQL 18 |
| ORM + migrations | TypeORM via `@nestjs/typeorm` + TypeORM CLI migrations (Prisma intentionally not used — see open question) |
| Auth | `@nestjs/jwt` (access JWT, custom global guard — no Passport) + opaque refresh token stored hashed in DB, bcrypt for passwords, httpOnly cookies |
| Validation | class-validator + class-transformer DTOs, global `ValidationPipe` |
| API docs | `@nestjs/swagger` (OpenAPI 3) at `/api/docs` |
| Rate limiting (bonus) | `@nestjs/throttler` + failed-login counter |
| Mail (bonus) | `nodemailer` over SMTP |
| Testing | Jest + Supertest (unit + e2e) |
| Lint / format | ESLint (flat config, typescript-eslint) + Prettier |
| Containers | **None** — Docker not used (project decision) |

\* Mail module only for bonus features: real SMTP via `nodemailer` (`SMTP_*`, `MAIL_FROM`); tests swap it for a recorder.

## 2. Versions, LTS & end of support

### Runtime, language & database
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **Node.js** | JS runtime | 26.x | **26.x — Active LTS** (since 2026-10-28); setup verified on 24 | 26 → **2029-04-30** · 24 (Maint. LTS) → 2028-04-30 · 22 (Maint. LTS) → 2027-04-30 · 20 → EOL 2026-04-30 | From Node 27 the project moves to one major/year (27.0 stable Apr 2027). Same version as frontend. `engines` is `>=24`; 26 LTS is the recommended target. |
| **TypeScript** | Language | 7.0.2 (Go-native compiler) | **6.0.x** (pinned 6.0.3) | No formal EOL | **NestJS 12 requires TypeScript 6.** TS 7.0 lacks the full programmatic API until 7.1 (Nest CLI, ts-jest, typescript-eslint rely on it). |
| **PostgreSQL** | Relational DB | 18.x (check if 19 GA) | **18.x** | 18 → **Nov 2030** · 17 → Nov 2029 · 16 → Nov 2028 · 14 → Nov 2026 | No "LTS" label: every major is supported 5 years. Always run the latest minor. |

### Framework & libraries
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **NestJS** (`@nestjs/core`, `common`, `platform-express`) | Framework | 12.1.x | **12.x** | Current major is supported; v11 receives limited/security fixes only for a transition period (see endoflife.date/nestjs) | v12 (Aug 2026): core packages are ESM, but **CommonJS apps remain supported** — we stay on CommonJS for smooth Jest support. |
| @nestjs/cli | Scaffolding / build | 12.x | 12.x | follows Nest | New v12 projects may default to Vitest — we explicitly keep **Jest**. |
| @nestjs/config | Env config + validation | match Nest 12 | latest | follows Nest | |
| @nestjs/jwt | Sign/verify JWT | match Nest 12 | latest | follows Nest | Force `algorithms: ['HS256']` |
| @nestjs/swagger | OpenAPI generation | match Nest 12 | latest | follows Nest | CLI plugin enabled |
| @nestjs/throttler | Rate limiting (bonus) | match Nest 12 | latest | follows Nest | In-memory storage |
| @nestjs/typeorm | TypeORM integration | match Nest 12 | latest | follows Nest | |
| **TypeORM** | ORM + migrations | 1.1.x (1.x is GA) | **1.x** | No formal EOL; only latest maintained | `synchronize: false`; migrations committed. |
| pg | PostgreSQL driver | 8.x | 8.x | — | |
| class-validator / class-transformer | DTO validation / transformation | 0.14.x / 0.5.x | same | — | Used by `ValidationPipe` and Swagger |
| bcrypt | Password hashing | 6.x | 6.x | — | Cost 12 (argon2 is an accepted alternative per PDF) |
| cookie-parser | Read cookies | 1.4.x | 1.4.x | — | |
| helmet | Security headers | 8.x | 8.x | — | |

### Tooling
| Technology | Purpose | Latest (current) | LTS / Recommended | End of support | Notes |
|---|---|---|---|---|---|
| **Jest** | Test runner | 30.4.x | **30.x** | Only latest major maintained | Unit (`*.spec.ts`) + e2e (`test/*.e2e-spec.ts`) |
| ts-jest | TS transform for Jest | matching Jest 30 | latest | — | Works with TypeScript 6 |
| @nestjs/testing | Testing module | match Nest 12 | latest | follows Nest | |
| Supertest | HTTP e2e tests | 7.x | 7.x | — | |
| ESLint + typescript-eslint | Linting | ESLint 10.x, typescript-eslint 8.x (flat config) | latest | Only latest major maintained | + `eslint-config-prettier` |
| Prettier | Formatting | 3.x | 3.x | — | |

> "—" = library has no published LTS/EOL policy; only the latest major/minor receives fixes. "match Nest 12" = use the `@nestjs/*` package version whose peer dependency is Nest 12.

## 3. Why these choices (for the code walkthrough)
- **NestJS:** one of the two backends named in the PDF; built-in DI, modules, guards, pipes, interceptors and filters map directly to the PDF's asks (layered structure, validation, consistent errors, Swagger).
- **Modular monolith:** one deployable + one DB (runs locally in minutes) with strict module boundaries (Auth → Users via exported service only). Clean structure without microservice over-engineering.
- **Custom global JWT guard + `@Public()` (no Passport):** secure-by-default and small enough to explain line by line — the PDF wants auth fundamentals, not a library doing it.
- **TypeORM instead of Prisma:** Prisma was excluded earlier; TypeORM is Nest's first-party ORM integration, supports PostgreSQL fully and has committed migrations. *Open question:* the PDF suggests Prisma for Nest.js — switch?
- **PostgreSQL 18:** the PDF's database; newest supported major with the longest remaining support (to 2030).
- **Opaque refresh tokens, hashed (SHA-256) in DB, rotated on every refresh with reuse detection:** satisfies "store refresh tokens in the database so you can invalidate them".
- **httpOnly cookies:** tokens unreachable from browser JS; `SameSite` + path scoping mitigate CSRF.
- **class-validator DTOs:** one class gives validation, typing and Swagger schema.
- **TypeScript 6.x:** required by NestJS 12; TS 7 tooling ecosystem not ready yet.

## 4. Sources
- Node.js release schedule — https://github.com/nodejs/release#release-schedule
- NestJS migration guide (v12) — https://docs.nestjs.com/migration-guide
- NestJS EOL — https://endoflife.date/nestjs
- PostgreSQL versioning policy — https://www.postgresql.org/support/versioning/
- TypeScript 7.0 — https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
- Jest 30 — https://jestjs.io/blog/2025/06/04/jest-30

## 5. Setup notes
- **ESM-only Nest, CommonJS app.** `@nestjs/*` 12 ships ESM-only packages. The app itself stays CommonJS (`module: nodenext`, no `"type": "module"`) and loads them through Node's `require(esm)`; this keeps Jest and the TypeORM CLI (ts-node) working without extra loaders.
- **Jest needs Node's VM-modules flag** for the same reason. `npm test` / `npm run test:e2e` wrap it (`node --experimental-vm-modules … jest`), so always run tests through the npm scripts. Running bare `npx jest` (or an IDE's Jest runner without that flag) fails with "Must use import to load ES Module".
- **Tooling pinned to TypeScript 6.0.x:** `typescript-eslint` accepts `<6.1` and `ts-jest` accepts `<7`.
- **Not installed yet (added with the auth work):** `@nestjs/jwt`, `bcrypt`, and (bonus) `@nestjs/throttler`.

## 6. Installed versions (setup, 2026-11-27)

Exact versions pinned in `package.json` (installed with exact versions); the lockfile is committed. 

**dependencies**

| Package | Version |
|---|---|
| @nestjs/common | 12.6.3 |
| @nestjs/config | 12.1.1 |
| @nestjs/core | 12.6.3 |
| @nestjs/platform-express | 12.6.3 |
| @nestjs/swagger | 12.1.3 |
| @nestjs/typeorm | 12.0.3 |
| class-transformer | 0.5.1 |
| class-validator | 0.15.1 |
| cookie-parser | 1.4.7 |
| helmet | 8.3.0 |
| pg | 8.23.1 |
| reflect-metadata | 0.2.2 |
| rxjs | 7.8.2 |
| typeorm | 1.1.3 |

**devDependencies**

| Package | Version |
|---|---|
| @eslint/js | 10.0.1 |
| @nestjs/cli | 12.0.15 |
| @nestjs/schematics | 12.0.17 |
| @nestjs/testing | 12.6.3 |
| @types/cookie-parser | 1.4.10 |
| @types/express | 5.0.6 |
| @types/jest | 30.0.0 |
| @types/node | 24.19.4 |
| @types/supertest | 7.2.1 |
| eslint | 10.15.0 |
| eslint-config-prettier | 10.1.8 |
| globals | 17.14.0 |
| jest | 30.5.2 |
| prettier | 3.10.1 |
| supertest | 7.3.2 |
| ts-jest | 29.4.15 |
| ts-node | 10.9.2 |
| typescript | 6.0.3 |
| typescript-eslint | 8.74.0 |
