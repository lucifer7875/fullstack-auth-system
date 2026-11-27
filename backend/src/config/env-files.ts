/**
 * Env files in priority order (the first file that defines a variable wins).
 * Shared by the Nest ConfigModule and the TypeORM CLI so both read the same configuration.
 */
export function getEnvFilePaths(nodeEnv: string = process.env.NODE_ENV ?? 'development'): string[] {
  return [`.env.${nodeEnv}`, '.env'];
}
