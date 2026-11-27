# Project rules (auth-backend)

## Folder map — where new code goes
| Path | Holds |
| --- | --- |
| `src/main.ts` | bootstrap only (create app, `setupApp`, Swagger outside production, listen) |
| `src/app.setup.ts` | global prefix, helmet, cookie-parser, CORS, pipes, filter, interceptor — shared with e2e tests |
| `src/app.module.ts` | root module: `ConfigModule`, `DatabaseModule`, feature modules |
| `src/config/` | `EnvironmentVariables` + `validateEnv`, env file order |
| `src/database/` | TypeORM options, CLI `data-source.ts`, `migrations/`, naming strategy |
| `src/common/{constants,decorators,filters,interceptors,interfaces,utils}/` | cross-cutting code, no feature knowledge |
| `src/modules/<feature>/` | `<feature>.module.ts`, `<feature>.controller.ts`, `<feature>.service.ts`, `dto/`, `entities/`, `guards/` |
| `test/` | e2e specs `*.e2e-spec.ts` + `jest-e2e.config.js` |
| `requirement/`, `test-cases/` | specs + test tickets (read before building a feature) |
| `docs/` | feature docs + code-review reports |

## Naming
| Thing | Rule | ✅ Example (repo) |
| --- | --- | --- |
| Files | kebab-case + role suffix | `all-exceptions.filter.ts`, `response-message.decorator.ts` |
| Classes | PascalCase + role suffix | `AllExceptionsFilter`, `TransformResponseInterceptor` |
| Module-level constants | UPPER_SNAKE | `API_PREFIX`, `GENERIC_SERVER_MESSAGE`, `TEST_DB_SUFFIX` |
| Error codes | `ErrorCode` enum, UPPER_SNAKE value = key | `EMAIL_ALREADY_EXISTS = 'EMAIL_ALREADY_EXISTS'` |
| Metadata keys | UPPER_SNAKE `_KEY` | `RESPONSE_MESSAGE_KEY` |
| Interfaces | PascalCase, no `I` prefix | `ApiErrorResponse`, `AppSetupOptions` |
| Unit tests | `<file>.spec.ts` next to the file | `snake-naming.strategy.spec.ts` |
| E2E tests | `test/<feature>.e2e-spec.ts` | `test/health.e2e-spec.ts` |
| Unused args | prefix `_` (lint `argsIgnorePattern: '^_'`) | `(_req, res)` |

## Imports
- Order: `node:` built-ins + external packages (alphabetical by path, as in `main.ts`) → relative imports. No path aliases (none in `tsconfig.json`).
  ✅ `import { join } from 'node:path';` ❌ `import { join } from 'path';`
- Node built-ins use the `node:` prefix. (`code`: `typeorm-options.ts`, `data-source.ts`)
- Named exports only; no `export default` except `src/database/data-source.ts` (TypeORM CLI needs it).
  ✅ `export class HealthModule {}` ❌ `export default class HealthModule {}`

## Formatting (Prettier `.prettierrc`)
- Single quotes, semicolons, trailing commas `all`, print width 100, 2-space indent, LF (`.editorconfig`).
- Run `npx prettier --write <files>`; `*.md`, `requirement/`, `test-cases/` are Prettier-ignored (hand-maintained).

## Banned patterns
| ❌ Don't | ✅ Do |
| --- | --- |
| `console.log(...)` | `private readonly logger = new Logger(<Class>.name)` |
| `process.env.X` in a service | `config.get('X', { infer: true })` |
| `res.status(400).json({...})` in a controller | `throw new BadRequestException({ code: ErrorCode.BAD_REQUEST, message })` |
| `return { success: true, data }` | `return data;` + `@ResponseMessage('...')` |
| `synchronize: true` | `npm run migration:generate` |
| `any` | `unknown` + type guard |
| returning an entity with `passwordHash` / token hashes | map to a response DTO / plain object without them |
| tokens in a JSON body | `Set-Cookie` via `CookieService` (httpOnly) |
| new dependency with `^` / `~` | `npm install --save-exact <pkg>` (all deps pinned) |
| Docker / docker-compose files | not used (project decision, `requirement/code-quality-setup.md` §5) |
