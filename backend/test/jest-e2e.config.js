/**
 * End-to-end tests: boot the app through Nest's testing module and call it over HTTP with
 * Supertest. Run with `npm run test:e2e` (serially — specs that touch the DB share one test DB).
 */
module.exports = {
  rootDir: '..',
  testEnvironment: 'node',
  testRegex: 'test/.*\\.e2e-spec\\.ts$',
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }],
  },
  moduleFileExtensions: ['js', 'json', 'ts'],
};
