import { defineConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default defineConfig(() => {
  return {
    ...viteConfig,
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      // Node 25+ ships its own (broken without --localstorage-file)
      // localStorage global, which shadows jsdom's implementation.
      execArgv: ['--no-experimental-webstorage'],
    },
  };
});
