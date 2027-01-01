import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    // Measured by `pnpm check:rules`. Only the rules have a target.
    coverage: {
      include: ['src/rules/**/*.ts'],
      reporter: 'text',
      thresholds: { perFile: true, lines: 95, branches: 90 },
    },
  },
});
