# Backend Architecture — NestJS Modular Monolith

**Priority:** Mandatory
**PDF reference:** Technical Requirements → Backend ("Organise code in a layered structure (Prefer Clean Architecture)"); Evaluation → Code Quality & Structure (25%)

---

## 1. Overview
The backend is a single **NestJS** application (one deployable, one PostgreSQL database) split into **feature modules with clear boundaries** — a *modular monolith*. Each module owns its controllers, services, DTOs and entities, and exposes only what other modules need through its `exports`.

Inside each module, code is layered (Clean-Architecture-inspired, without over-engineering):

```
Controller  (HTTP: routes, DTO validation, cookies)       ← presentation
   ↓
Service     (business rules: hashing, tokens, rotation)   ← application / domain
   ↓
Repository  (TypeORM Repository<Entity>)                   ← infrastructure
   ↓
PostgreSQL
```

## 2. Modules
| Module | Responsibility | Exports | Imports | Priority |
|---|---|---|---|---|
| `ConfigModule` (global) | Load + validate env vars | `ConfigService` | — | Mandatory |
| `DatabaseModule` | TypeORM connection, migrations config | — | Config | Mandatory |
| `UsersModule` | `User` entity, user lookup/creation, `/users/me`, admin list | `UsersService` | — | Mandatory |
| `AuthModule` | register, login, refresh, logout, `RefreshToken` entity, JWT guard, cookies | guards, decorators | `UsersModule`, `JwtModule` | Mandatory |
| `HealthModule` | `GET /api/health` | — | — | Mandatory |
| `MailModule` | SMTP mail sender (nodemailer) behind a `MailService` interface | `MailService` | — | Optional (bonus) |

**Boundary rules**
1. A module never injects another module's **repository** — only its exported **service** (e.g. `AuthService` calls `UsersService.findByEmail()`, never `Repository<User>`).
2. Each entity belongs to exactly one module (`User` → Users, `RefreshToken` / reset / verification tokens → Auth).
3. No circular module imports (Auth → Users only, never Users → Auth).
4. Cross-cutting code lives in `common/` and has no feature knowledge.

## 3. Proposed folder structure
```
backend/
├── src/
│   ├── main.ts                     # bootstrap: global prefix /api, pipes, filters, cookie-parser, helmet, CORS, Swagger
│   ├── app.module.ts
│   ├── config/                     # configuration.ts, env.validation.ts
│   ├── database/
│   │   ├── data-source.ts          # TypeORM DataSource for CLI migrations
│   │   ├── migrations/             # generated migration files (committed)
│   │   └── seeds/                  # admin seed (bonus)
│   ├── common/
│   │   ├── filters/                # AllExceptionsFilter → standard error shape
│   │   ├── interceptors/           # TransformResponseInterceptor → standard success shape
│   │   ├── decorators/             # @Public(), @CurrentUser(), @Roles()
│   │   └── utils/                  # crypto helpers (randomToken, sha256)
│   └── modules/
│       ├── users/
│       │   ├── users.module.ts
│       │   ├── users.controller.ts
│       │   ├── users.service.ts
│       │   ├── entities/user.entity.ts
│       │   └── dto/                # user-response.dto.ts, list-users-query.dto.ts
│       ├── auth/
│       │   ├── auth.module.ts
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── token.service.ts    # sign access JWT, issue/rotate/revoke refresh tokens
│       │   ├── cookie.service.ts   # set/clear auth cookies with consistent options
│       │   ├── guards/             # jwt-auth.guard.ts, roles.guard.ts (bonus)
│       │   ├── entities/           # refresh-token.entity.ts (+ bonus token entities)
│       │   └── dto/                # register.dto.ts, login.dto.ts, …
│       ├── health/
│       └── mail/                   # bonus
├── test/                           # e2e tests (Jest + Supertest)
├── .env.example
├── eslint.config.mjs
└── package.json
```

## 4. Global application setup (`main.ts`)
- `app.setGlobalPrefix('api')`.
- Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true, errorHttpStatusCode: 422 })`.
- Global `AllExceptionsFilter` and `TransformResponseInterceptor` (see `api-standards.md`).
- Global `JwtAuthGuard` registered as `APP_GUARD` → **secure by default**; public endpoints opt out with `@Public()`.
- `helmet()`, `cookie-parser`, `enableCors({ origin: CLIENT_ORIGIN, credentials: true })`.
- Swagger (`@nestjs/swagger`) at `/api/docs`.
- `app.enableShutdownHooks()`.

## 5. Layer rules
| Layer | May do | Must NOT do |
|---|---|---|
| Controller | Bind routes, receive validated DTOs, set cookies via `CookieService`, return data | Hash passwords, sign tokens, query DB |
| Service | Business rules, transactions, throw Nest HTTP exceptions with error codes | Touch `Request`/`Response` objects |
| Entity / Repository | Schema + persistence | Contain business rules |

## 6. Acceptance criteria
- [ ] Each feature lives in its own module; no module imports another module's repository.
- [ ] Every endpoint is protected unless explicitly marked `@Public()`.
- [ ] All responses (success and error) leave through the global interceptor/filter.
- [ ] Dependency graph has no circular imports (`Auth → Users` only).

## 7. Why modular monolith (walkthrough notes)
- One deployable and one DB → simple to run in < 10 min (PDF README criterion).
- Clear module boundaries → each feature can be reasoned about, tested and, if ever needed, extracted into a service later.
- Avoids microservice over-engineering, which the PDF explicitly discourages.
