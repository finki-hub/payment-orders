import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

// E2E_PORT lets parallel local runs (e.g. two worktrees) use their own server.
const PORT = Number(process.env['E2E_PORT'] ?? '4173');
const isCi = process.env['CI'] === 'true';

export default defineConfig({
  forbidOnly: isCi,
  fullyParallel: true,
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { height: 900, width: 1_440 },
      },
    },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    // Print media, presets and privacy also in Firefox, whose print engine differs.
    {
      grepInvert: /@pdf/u,
      name: 'firefox',
      testMatch: [
        'editor.spec.ts',
        'presets.spec.ts',
        'print.spec.ts',
        'privacy.spec.ts',
      ],
      use: { ...devices['Desktop Firefox'] },
    },
  ],
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  retries: isCi ? 1 : 0,
  testDir: './e2e',
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    locale: 'mk-MK',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${String(PORT)} --strictPort`,
    reuseExistingServer: !isCi,
    timeout: 180_000,
    url: `http://localhost:${String(PORT)}`,
  },
});
