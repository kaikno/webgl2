import { existsSync } from 'node:fs';

import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const executable =
  process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/__tests__/*.test.ts'] } },
      {
        test: {
          name: 'webgl2',
          include: ['**/__tests__/*.browser.ts'],

          browser: {
            enabled: true,
            headless: true,

            provider: playwright({
              launchOptions: {
                executablePath: executable,
                args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
              },
            }),

            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
