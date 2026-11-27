import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { getEnvFilePaths } from '../config/env-files';
import { validateEnv } from '../config/env.validation';
import { buildDataSourceOptions } from './typeorm-options';

/**
 * Entry point for the TypeORM CLI (`npm run migration:*`). The CLI runs outside Nest, so it
 * loads the same env files itself. `loadEnvFile` never overrides variables that are already
 * set, which matches Nest's "first file wins" precedence.
 */
for (const path of getEnvFilePaths()) {
  if (existsSync(path)) process.loadEnvFile(path);
}

const env = validateEnv(process.env);

export default new DataSource(
  buildDataSourceOptions({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
  }),
);
