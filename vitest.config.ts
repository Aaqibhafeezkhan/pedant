import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/rules/*.ts'],
      exclude: ['src/rules/index.ts'],
      thresholds: { lines: 85, branches: 85 }
    }
  }
});
