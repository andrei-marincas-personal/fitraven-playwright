import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { defineBddConfig } from 'playwright-bdd';
import { clientAuthFile } from './utils/auth';

const isCI = !!process.env.CI;
const baseURL = process.env.BASE_URL ?? 'https://fitraven.app';

// Locally the system Chrome is used (bundled Chromium is not available on every OS version);
// CI installs Playwright's own browsers on Ubuntu.
const chromeChannel = isCI ? {} : { channel: 'chrome' as const };

// Journeys after login need a dedicated test account (TEST_USER_EMAIL / TEST_USER_PASSWORD).
// Without it, the authenticated projects are left out instead of failing.
const hasTestUser = !!(process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD);

// The HTML report is public, and these files would expose the password or the session of the test account.
const noRecordings = { trace: 'off', screenshot: 'off', video: 'off' } as const;

// Gherkin scenarios (tests/bdd/*.feature) are compiled into Playwright tests by `bddgen`.
const bddTestDir = defineBddConfig({
  features: 'tests/bdd/**/*.feature',
  steps: 'tests/bdd/steps/**/*.ts',
  outputDir: '.features-gen',
  examplesTitleFormat: 'Example #<_index_>: status <status>',
});

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: isCI ? 'retain-on-failure' : 'off',
    locale: 'en-GB',
    // Requests that pass through the PWA's service worker skip `page.route` in WebKit, so mocked
    // calls would reach the real server. The read-only guard of the authenticated tests needs this too.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'bdd',
      testDir: bddTestDir,
      use: { ...devices['Desktop Chrome'], ...chromeChannel },
    },
    {
      name: 'desktop-chrome',
      testDir: './tests',
      testIgnore: ['**/api/**', '**/authenticated/**', '**/bdd/**'],
      use: { ...devices['Desktop Chrome'], ...chromeChannel },
    },
    {
      name: 'mobile-chrome',
      testDir: './tests/e2e',
      use: { ...devices['Pixel 7'], ...chromeChannel },
    },
    // Logs in once per run and saves the session, so authenticated tests skip the login form.
    ...(hasTestUser
      ? [
          {
            name: 'client-login',
            testDir: './tests/authenticated',
            testMatch: '**/client-login.spec.ts',
            use: { ...devices['Desktop Chrome'], ...chromeChannel, ...noRecordings },
          },
          {
            name: 'authenticated',
            testDir: './tests/authenticated',
            testIgnore: '**/client-login.spec.ts',
            dependencies: ['client-login'],
            use: {
              ...devices['Desktop Chrome'],
              ...chromeChannel,
              ...noRecordings,
              storageState: clientAuthFile,
            },
          },
        ]
      : []),
    // WebKit (Safari engine) runs in CI only.
    ...(isCI
      ? [{
          name: 'mobile-safari',
          testDir: './tests/e2e',
          use: { ...devices['iPhone 14'] },
        }]
      : []),
  ],
});
