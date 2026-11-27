import 'reflect-metadata';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

/**
 * Single source of truth for the environment contract. The app refuses to start when a
 * variable is missing or malformed, so misconfiguration fails fast instead of at first use.
 * Keep `.env.example` in sync with this class.
 */
export class EnvironmentVariables {
  // Application
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 4000;

  /** Origin of the web app; the only origin CORS allows. */
  @IsUrl({ require_tld: false })
  CLIENT_ORIGIN!: string;

  /** Public URL of the web app; used to build links in (mocked) emails. */
  @IsUrl({ require_tld: false })
  APP_URL!: string;

  // Database
  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number = 5432;

  @IsString()
  @IsNotEmpty()
  DB_NAME!: string;

  @IsString()
  @IsNotEmpty()
  DB_USER!: string;

  @IsString()
  DB_PASSWORD!: string;

  // Auth
  @IsString()
  @MinLength(32, { message: 'JWT_ACCESS_SECRET must be at least 32 characters long' })
  @Matches(/^(?!change_me)/, {
    message: 'JWT_ACCESS_SECRET still has the placeholder value from .env.example',
  })
  JWT_ACCESS_SECRET!: string;

  /** Anything `ms` understands for seconds/minutes/hours/days, e.g. `15m`. */
  @Matches(/^\d+[smhd]$/, { message: 'JWT_ACCESS_EXPIRES_IN must look like 15m, 1h or 7d' })
  JWT_ACCESS_EXPIRES_IN: string = '15m';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  REFRESH_TOKEN_EXPIRES_DAYS: number = 7;

  @Type(() => Number)
  @IsInt()
  @Min(4)
  @Max(15)
  BCRYPT_ROUNDS: number = 12;

  /** Send cookies with the `Secure` flag. Must be true whenever the API is served over HTTPS. */
  @Transform(({ value }: { value: unknown }) => value === true || value === 'true')
  @IsBoolean()
  COOKIE_SECURE: boolean = false;

  // Optional (bonus features)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  LOGIN_MAX_ATTEMPTS: number = 5;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  LOGIN_WINDOW_MINUTES: number = 15;

  @IsOptional()
  @IsEmail()
  SEED_ADMIN_EMAIL?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  SEED_ADMIN_PASSWORD?: string;
}

/** Suffix every test database must use, so tests can never run against real data. */
const TEST_DB_SUFFIX = '_test';

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config, { exposeDefaultValues: true });

  // Never echo values back: they may be secrets.
  const errors = validateSync(env, { validationError: { target: false, value: false } });
  if (errors.length > 0) {
    const problems = errors
      .flatMap((error) => Object.values(error.constraints ?? {}))
      .map((message) => `  - ${message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${problems}`);
  }

  if (env.NODE_ENV === NodeEnv.Test && !env.DB_NAME.endsWith(TEST_DB_SUFFIX)) {
    throw new Error(
      `Invalid environment configuration:\n  - DB_NAME must end with "${TEST_DB_SUFFIX}" when NODE_ENV=test`,
    );
  }

  return env;
}
