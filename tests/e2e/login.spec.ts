import { test, expect } from '../../fixtures/test';
import { uniqueEmail } from '../../utils/data';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.expectLoaded();
  });

  test('shows the email form and social sign-in @smoke', async ({ loginPage, page }) => {
    await expect(loginPage.email).toBeVisible();
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.submit).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  });

  test('email and password are required', async ({ loginPage, page }) => {
    await loginPage.submit.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect.poll(() => loginPage.email.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await expect.poll(() => loginPage.password.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  });

  test('rejects a malformed email address', async ({ loginPage }) => {
    await loginPage.email.fill('not-an-email');
    await loginPage.password.fill('Whatever123!');
    await loginPage.submit.click();
    await expect.poll(() => loginPage.email.evaluate((el: HTMLInputElement) => el.validity.typeMismatch)).toBe(true);
  });

  test('password visibility can be toggled', async ({ loginPage }) => {
    await loginPage.password.fill('Secret123!');
    await expect(loginPage.password).toHaveAttribute('type', 'password');
    await loginPage.showPassword.click();
    await expect(loginPage.password).toHaveAttribute('type', 'text');
    await loginPage.showPassword.click();
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('wrong credentials show a generic error (no account enumeration)', async ({ loginPage, page, isMobile }) => {
    // Real request against the server; run once per suite to respect the login throttle.
    test.skip(isMobile, 'Covered on desktop; avoids extra failed-login records');
    const response = page.waitForResponse('**/api/auth/password-auth');
    await loginPage.login(uniqueEmail(), 'WrongPassword123!');
    expect((await response).status()).toBe(401);
    await expect(loginPage.error).toHaveText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('shows the server message when sign-in is throttled (mocked 429)', async ({ loginPage, page }) => {
    const message = 'Too many attempts. Try again in 15 minutes.';
    await page.route('**/api/auth/password-auth', (route) =>
      route.fulfill({ status: 429, json: { configured: true, success: false, error: message } }),
    );
    await loginPage.login(uniqueEmail(), 'Whatever123!');
    await expect(loginPage.error).toContainText(message);
  });

  test('"Create an account" switches to sign-up', async ({ loginPage, registerPage }) => {
    await loginPage.createAccount.click();
    await registerPage.expectLoaded();
  });
});
