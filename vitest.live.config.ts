import { defineConfig } from 'vitest/config';

// The opt-in tests that ask the real catalogues, to confirm they still answer
// the way the unit tests assume. Slow and dependent on the network.
export default defineConfig({
  test: {
    include: ['test/live/**/*.live.test.ts'],
    testTimeout: 60_000,
  },
});
