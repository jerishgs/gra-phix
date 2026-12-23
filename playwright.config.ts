import { defineConfig } from '@playwright/test';

try {
  process.loadEnvFile('.env.local');
} catch {
  // no such file: the variables are set another way
}

// These tests create, change and delete content, so they refuse to run against a hosted database.
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(process.env.SUPABASE_URL ?? '')) {
  throw new Error('SUPABASE_URL must point to a local test database. See "Tests" in README.md.');
}

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  workers: 4,
  timeout: 40_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: { baseURL: 'http://localhost:3200', viewport: { width: 1440, height: 900 }, launchOptions: { args: ['--no-proxy-server'] } },
  projects: [
    { name: 'setup', testMatch: 'setup.ts' },
    { name: 'tests', testMatch: '*.spec.ts', dependencies: ['setup'], use: { storageState: 'test-results/admin.json' } },
  ],
  webServer: { command: 'npx next start -p 3200', url: 'http://localhost:3200/robots.txt', reuseExistingServer: true },
});
