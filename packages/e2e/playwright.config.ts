/* eslint eqeqeq: "off", curly: "error" */

import type {PlaywrightTestConfig} from '@playwright/test';
import {devices} from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {TestOptions} from './TestsLogic/fixtures';
import {MAX_WORKERS} from './TestsLogic/testAccounts';

// Defaults for a run on this machine against a local k3d (the carbonio-k3d repository); each can
// be set in the environment instead. They go into process.env so that the workers use the same server.
process.env.STAGING ??= 'https://localhost/';
process.env.DOMAIN ??= 'demo.zextras.io';
// Each run writes its traces to a folder of its own: Playwright empties the output folder as a run starts, before
// globalSetup, so with one shared folder a second run would delete the files of the run in progress before the
// run lock (TestsLogic/runLock.ts) stops it. Set here, in the runner, so that the workers it starts inherit it.
process.env.E2E_RUN_ID ??= `run-${Date.now()}`;

// k3d's certificate is signed by the team CA. Node reads NODE_EXTRA_CA_CERTS when a process starts:
// set here, it applies to the workers and scripts, which start after the config is read.
const K3D_CA = path.join('certs', 'zextras-dev-ca.crt');
function findK3dCertificate(): string {
  const k3dDirs = [process.env.CARBONIO_K3D_DIR, path.resolve(__dirname, '../../../carbonio-k3d')].filter(
    (dir): dir is string => !!dir,
  );
  const found = k3dDirs.map((dir) => path.join(dir, K3D_CA)).find((file) => fs.existsSync(file));
  if (!found) {
    throw new Error(
      `The k3d CA certificate was not found in ${k3dDirs.map((dir) => path.join(dir, K3D_CA)).join(' or ')}. ` +
      'Set CARBONIO_K3D_DIR to your carbonio-k3d checkout, or NODE_EXTRA_CA_CERTS to the certificate.',
    );
  }
  return found;
}
if (!process.env.NODE_EXTRA_CA_CERTS && new URL(process.env.STAGING).hostname === 'localhost') {
  process.env.NODE_EXTRA_CA_CERTS = findK3dCertificate();
}

// With ADMIN_UI_URL (pnpm e2e:dev) the console comes from the Vite dev server of this checkout, which
// proxies the server calls to k3d. Playwright starts it unless it is already running, and stops it
// after the run; the `setup` project checks that a running one belongs to this checkout.
function devServer(): PlaywrightTestConfig['webServer'] {
  if (!process.env.ADMIN_UI_URL) {
    return undefined;
  }
  const url = new URL(process.env.ADMIN_UI_URL);
  // Vite itself, not `pnpm dev`: pnpm starts it in a process group of its own, which Playwright does
  // not stop after the run, so the dev server would outlive it.
  return {
    command: `node_modules/.bin/vite --port ${url.port || (url.protocol === 'https:' ? '443' : '80')} --strictPort`,
    cwd: path.resolve(__dirname, '../../apps/admin-ui-bootstrap'),
    url: new URL('/carbonioAdmin/', url).href,
    reuseExistingServer: true,
    timeout: 120_000,
  };
}

// Half of this machine's cores, but no more workers than there are test accounts for.
const WORKERS = Math.min(Math.max(1, Math.floor(os.availableParallelism() / 2)), MAX_WORKERS);

/**
 * See https://playwright.dev/docs/test-configuration.
 */

const config: PlaywrightTestConfig<TestOptions> = {
  testDir: './TestsLogic/AdminUITests',
  /* Maximum time one test can run for. */

  timeout: 200 * 1000,

  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 20000,
  },
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* No retries: a failure shows at once. --retries=1 to retry. */
  retries: 0,
  /* --workers=N overrides it. */
  workers: WORKERS,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  /* dot on the terminal; an HTML report in playwright-report/, opened with `pnpm e2e:report`. */
  reporter: [['dot'], ['html', {open: 'never'}]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */

  // One run at a time on this machine: a second run stops before its first test (TestsLogic/runLock.ts).
  globalSetup: './TestsLogic/runLock.ts',
  use: {
    // viewport: { height: 816, width: 1536 },
    extraHTTPHeaders: {
      // We set this header per GitHub guidelines.
    },
    // Allpy storageState
    // storageState: './userForLoginStorageState.json',
    /* No browser windows; --headed shows them. */
    headless: true,
    /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
    actionTimeout: 20000,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.STAGING,
    domain: process.env.DOMAIN,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'retain-on-failure',
    ignoreHTTPSErrors: true,
  },

  /* Configure projects for major browsers */
  projects: [
    /* Prepares the server and removes the test domains and COSes left by earlier runs, once before
       the browser projects. */
    {
      name: 'setup',
      testMatch: /cleanup\.setup\.ts/,
    },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: {height: 816, width: 1536},
        contextOptions: {
          // chromium-specific permissions
          permissions: ['clipboard-read', 'clipboard-write'],
        },
        launchOptions: {
          args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
        },
      },
    },
    {
      name: 'firefox',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Firefox'],
        viewport: {height: 816, width: 1536},
        contextOptions: {
          // firefox-specific permissions
          permissions: ['notifications'],
        },
        launchOptions: {
          firefoxUserPrefs: {
            // use fake audio and video media
            "media.navigator.streams.fake": true,
            "media.navigator.permission.disabled": true,
            "permissions.default.microphone": 1,
            "permissions.default.camera": 1,
          },
        },
      },
    },
    {
      name: 'webkit',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Safari'],
        viewport: {height: 816, width: 1536},
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: {
    //     ...devices['Pixel 5'],
    //   },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: {
    //     ...devices['iPhone 12'],
    //   },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: {
    //     channel: 'msedge',
    //   },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: {
    //     channel: 'chrome',
    //   },
    // },
  ],

  /* Folder for test artifacts such as screenshots, videos, traces, etc.: one per run (see E2E_RUN_ID above). */
  outputDir: `test-results/${process.env.E2E_RUN_ID}`,

  webServer: devServer(),
};

export default config;
