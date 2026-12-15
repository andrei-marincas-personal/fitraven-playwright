import { test, expect } from '../../fixtures/test';

// Sign-up is protected by Cloudflare Turnstile, so these tests cover the form itself
// and never create real accounts in production.
test.describe('Register', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.expectLoaded();
  });

  test('shows every field of the sign-up form @smoke', async ({ registerPage }) => {
    for (const field of [registerPage.firstName, registerPage.lastName, registerPage.email, registerPage.password, registerPage.confirmPassword]) {
      await expect(field).toBeVisible();
      await expect(field).toHaveAttribute('required', '');
    }
    await expect(registerPage.terms).not.toBeChecked();
  });

  test('accepting the terms checkbox is required', async ({ registerPage }) => {
    await expect.poll(() => registerPage.terms.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
    await registerPage.terms.check();
    await expect.poll(() => registerPage.terms.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(false);
  });

  test('"Log in" switches back to the login form', async ({ registerPage, loginPage }) => {
    await registerPage.logIn.click();
    await loginPage.expectLoaded();
  });
});
