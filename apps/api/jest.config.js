/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  roots: ['<rootDir>/src', '<rootDir>/test'],
  // Covers both `validators.spec.ts` and the `*.e2e-spec.ts` acceptance suites.
  testMatch: ['**/*.spec.ts', '**/*-spec.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }],
  },
  // Resolve the shared validators from source so tests never depend on a prior build.
  moduleNameMapper: {
    '^@oak/validators$': '<rootDir>/../../packages/validators/src/index.ts',
  },
  testTimeout: 120000,
  maxWorkers: 1,
  clearMocks: true,
  passWithNoTests: false,
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.module.ts', '!src/main.ts', '!src/seed/**'],
};
