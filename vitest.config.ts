import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // Live tests talk to the real catalogues; run them with `npm run test:live`.
    exclude: ['test/live/**'],
    coverage: {
      provider: 'v8',
      // Every source file counts, whether or not a test imports it.
      include: ['src/**'],
      // The Obsidian adapters and the composition root are outside the gate:
      // they can only be tested against stand-ins, so they are kept thin by
      // lint rules and checked in a vault instead.
      exclude: ['src/obsidian/**', 'src/main.ts'],
      reporter: ['text', 'html'],
      thresholds: { lines: 95, branches: 95, functions: 95, statements: 95 },
    },
  },
});
