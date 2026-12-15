import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', 'blob-report/', '.features-gen/'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // A forgotten `await` is the most common cause of flaky Playwright tests.
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts', 'pages/**/*.ts', 'fixtures/**/*.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // Page-object methods named expect* (e.g. expectLoaded) are assertions.
      'playwright/expect-expect': ['warn', { assertFunctionPatterns: ['^expect[A-Z]'] }],
      // test.skip(isMobile, 'reason') is intentional; unconditional skips are still reported.
      'playwright/no-skipped-test': ['warn', { allowConditional: true }],
    },
  },
  {
    // Given/When/Then callbacks are test bodies, compiled into Playwright tests by playwright-bdd.
    files: ['tests/bdd/steps/**/*.ts'],
    rules: { 'playwright/no-standalone-expect': 'off' },
  },
);
