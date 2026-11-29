import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from './snake-naming.strategy';

export interface DatabaseConnection {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

/**
 * Options shared by the running app (DatabaseModule) and the TypeORM CLI (data-source.ts),
 * so migrations are always generated against exactly what the app uses.
 *
 * Globs resolve to `.ts` under ts-node/ts-jest and `.js` in the compiled build.
 * The schema is owned by migrations — `synchronize` stays off in every environment.
 */
export function buildDataSourceOptions(connection: DatabaseConnection): DataSourceOptions {
  return {
    type: 'postgres',
    ...connection,
    // Primary keys default to gen_random_uuid() (built into PostgreSQL 13+), so no extension
    // has to be installed and the app needs no superuser rights.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    entities: [join(__dirname, '..', 'modules', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
    migrationsRun: false,
    logging: ['error', 'warn', 'migration'],
  };
}
