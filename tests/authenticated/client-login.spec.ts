import { test, expect } from '../../fixtures/test';
import { clientAuthFile, testUser } from '../../utils/auth';

// Shorter than the test timeout, so the cleanup below still runs when something hangs.
test.use({ actionTimeout: 10_000 });

// Runs first: the other authenticated tests reuse the session saved here instead of logging in again.
test('a client can log in with valid credentials', async ({ loginPage, page }) => {
  const { email, password } = testUser();
  await loginPage.goto();
  await loginPage.expectLoaded();

  try {
    const response = page.waitForResponse('**/api/auth/password-auth', { timeout: 15_000 });
    await Promise.all([response, loginPage.loginWithoutLogging(email, password)]);
    expect((await response).status(), 'the test account could not sign in').toBe(200);
    await expect(page).not.toHaveURL(/\/login$/);
  } finally {
    await loginPage.clearCredentials();
  }

  // indexedDB: auth SDKs often keep their tokens there rather than in cookies.
  await page.context().storageState({ path: clientAuthFile, indexedDB: true });
});
