// Config for `npm run balance` (scripts/balance.report.ts). Kept apart from `npm test`
// because it's a slow report, not a pass/fail test.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['scripts/balance.report.ts'],
    testTimeout: 15 * 60 * 1000,
    silent: false,
  },
});
