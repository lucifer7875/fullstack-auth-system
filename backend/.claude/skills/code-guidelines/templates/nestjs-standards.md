# NestJS standards (auth-backend)

Source legend: `code` = example quoted from this repo · `req` = from `requirement/*.md`, code not written yet → `proposed — confirm` at first implementation.

## Modules (modular monolith)
- Each feature lives in `src/modules/<feature>/` with its own `<feature>.module.ts`. (`code`)
  ✅ `@Module({ controllers: [HealthController] }) export class HealthModule {}` (`health.module.ts`)
  ❌ registering `HealthController` directly in `AppModule.controllers`
- A module exposes only what others need through `exports`; another module injects that service, never `Repository<OtherEntity>`. (`req`: architecture-modular-monolith.md §2)
  ✅ `constructor(private readonly usersService: UsersService) {}` in `AuthService`
  ❌ `@InjectRepository(User) private users: Repository<User>` inside `AuthService`
- Imports go one way: `AuthModule → UsersModule`; `UsersModule` never imports `AuthModule`. (`req`)
- Cross-cutting code lives in `src/common/` and has no feature imports. (`code`)
  ✅ `src/common/filters/all-exceptions.filter.ts` imports only `@nestjs/common`, `express`, `../constants`, `../interfaces`
  ❌ `src/common/...` importing from `../modules/users/...`

## Layers
| Layer | Does | Never |
| --- | --- | --- |
| Controller | route, DTO in, set cookies via `CookieService`, return data | hash, sign tokens, query DB |
| Service | business rules, transactions, throw HTTP exceptions with `ErrorCode` | touch `Request` / `Response` |
| Entity / Repository | schema + persistence | business rules |
- Controller method body ≤ 1 service call + cookie handling. (`req`: §5 layer rules)
  ✅ `return this.authService.register(dto);`
  ❌ `const hash = await bcrypt.hash(dto.password, 12);` inside a controller

## Dependency injection + config
- Read env only through `ConfigService<EnvironmentVariables, true>` with `{ infer: true }`; `process.env` only in `src/config/` and `src/database/data-source.ts`. (`code`)
  ✅ `config.get('DB_HOST', { infer: true })` (`database.module.ts`)
  ❌ `const host = process.env.DB_HOST;` in a service
- New env var → add it to `EnvironmentVariables` (with validators) AND `.env.example` (+ `.env.test.example` if tests need it) in the same change. (`code`: `env.validation.ts` header comment)
- Inject with `private readonly` constructor parameters. (`code`)
  ✅ `constructor(private readonly reflector: Reflector) {}` (`transform-response.interceptor.ts`)

## Controllers + Swagger
- Every controller has `@ApiTags('<Feature>')`; every route has `@ApiOperation({ summary })` and `@ResponseMessage('<text>')`. (`code`)
  ✅ `@Get() @ResponseMessage('Service is healthy') @ApiOperation({ summary: 'Liveness check' })`
  ❌ a route without `@ResponseMessage` → envelope says `"Success"`
- Route paths are lowercase kebab-case nouns; global prefix `api` is added by `setupApp`, never in `@Controller()`. (`code`)
  ✅ `@Controller('health')` ❌ `@Controller('api/health')`

## DTOs + validation
- One DTO class per body/query in `src/modules/<feature>/dto/<name>.dto.ts`, decorated with class-validator + `@ApiProperty()`. (`req`: api-standards.md §5)
  ✅ `@IsEmail() @Transform(({ value }) => value.trim().toLowerCase()) email: string;`
  ❌ `@Body() body: { email: string }` (plain type → no validation)
- Never disable `whitelist` / `forbidNonWhitelisted` per route. (`code`: `app.setup.ts`)

## Async
- Every promise is awaited or returned; `@typescript-eslint/no-floating-promises` is `error`. (`code`)
  ✅ `bootstrap().catch((error: unknown) => { Logger.error(...); process.exit(1); });` (`main.ts`)
  ❌ `bootstrap();`
- Type `catch` variables as `unknown` and narrow with `instanceof Error`. (`code`: `main.ts`)

## TypeScript
- No `any` (`@typescript-eslint/no-explicit-any: error`); use `unknown` + type guards. (`code`)
  ✅ `function isRecord(value: unknown): value is Record<string, unknown>` (`all-exceptions.filter.ts`)
- `import type` for type-only imports. (`code`)
  ✅ `import type { Request, Response } from 'express';`
- Override methods carry `override` (`noImplicitOverride`). (`code`)
  ✅ `override columnName(...)` (`snake-naming.strategy.ts`)
- Explicit return types on exported functions. (`code`)
  ✅ `export function setupApp(app: INestApplication, { clientOrigin }: AppSetupOptions): void`

## Entities + migrations
- Entities: `src/modules/<feature>/entities/<name>.entity.ts`, camelCase properties; `SnakeNamingStrategy` maps to snake_case — no per-column `name`. (`code`: `snake-naming.strategy.ts`)
  ✅ `@Column() passwordHash: string;` → column `password_hash`
  ❌ `@Column({ name: 'password_hash' }) passwordHash: string;`
- Schema changes: `npm run migration:generate -- src/database/migrations/<Name>` → commit the file; never set `synchronize: true`. (`code`: `typeorm-options.ts`)
