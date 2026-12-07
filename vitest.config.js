import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const testDb = fileURLToPath(new URL('./server/data/test-marketmate.db', import.meta.url));

/**
 * Two Vitest projects share one command:
 *  - "server": Node environment, Supertest integration + pure unit tests.
 *  - "client": jsdom environment, React Testing Library + axe accessibility checks.
 * Run `npm test` from the repository root.
 */
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary', 'html', 'lcov'],
      reportsDirectory: './coverage',
      include: ['server/src/**/*.js', 'client/src/**/*.{js,jsx}'],
      exclude: [
        'server/src/server.js',
        'server/src/seed/**',
        'client/src/main.jsx',
        '**/*.test.{js,jsx}',
        '**/node_modules/**',
        '**/dist/**',
      ],
    },
    projects: [
      {
        test: {
          name: 'server',
          root: './server',
          environment: 'node',
          include: ['test/**/*.test.js'],
          globalSetup: ['./test/global-setup.js'],
          fileParallelism: false,
          pool: 'forks',
          poolOptions: { forks: { singleFork: true } },
          testTimeout: 20000,
          hookTimeout: 20000,
          env: {
            NODE_ENV: 'test',
            DATABASE_PATH: testDb,
            JWT_SECRET: 'test-secret-do-not-use-in-production-0123456789',
            GEMINI_API_KEY: '',
            CLIENT_ORIGIN: 'http://localhost:5173',
          },
        },
      },
      {
        esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
        test: {
          name: 'client',
          root: './client',
          environment: 'jsdom',
          include: ['src/**/*.test.{js,jsx}'],
          setupFiles: ['./test/setup.js'],
          css: false,
          testTimeout: 15000,
        },
      },
    ],
  },
});
