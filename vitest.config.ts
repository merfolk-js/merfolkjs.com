import { defineConfig } from 'vitest/config';

// The tests read the built site in dist/, so run `pnpm build` first.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
