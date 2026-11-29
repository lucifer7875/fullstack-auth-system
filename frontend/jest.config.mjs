import nextJest from 'next/jest.js';

// Next deliberately skips `.env.local` when NODE_ENV=test, but next/jest still evaluates
// next.config.ts, which requires BACKEND_URL. Tests never reach a backend, so a default suffices.
process.env.BACKEND_URL ??= 'http://localhost:4000';

// next/jest wires up the SWC transform, CSS/image mocks, `.env` loading and the tsconfig
// `paths` (the `@/` alias), so none of that is configured by hand here.
const createJestConfig = nextJest({ dir: './' });

export default createJestConfig({
  testEnvironment: 'jest-environment-jsdom',
  // jest.mock('@/…') strings are not rewritten by the SWC transform, so map the alias for them too.
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/**/*.d.ts'],
});
