import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { uniqueEmail } from '../../../utils/data';

Given('I am on the login page', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.expectLoaded();
});

Given(
  'the sign-in service responds with status {int} and the error {string}',
  async ({ page }, status: number, error: string) => {
    await page.route('**/api/auth/password-auth', (route) =>
      route.fulfill({ status, json: { configured: true, success: false, error } }),
    );
  },
);

When('I submit the login form without filling it in', async ({ loginPage }) => {
  await loginPage.submit.click();
});

When('I log in with an unknown email and the password {string}', async ({ loginPage }, password: string) => {
  await loginPage.login(uniqueEmail(), password);
});

Then('I see the email and password fields', async ({ loginPage }) => {
  await expect(loginPage.email).toBeVisible();
  await expect(loginPage.password).toBeVisible();
  await expect(loginPage.submit).toBeEnabled();
});

Then('I can continue with Google', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
});

Then('the email and password fields are marked as missing', async ({ loginPage }) => {
  await expect.poll(() => loginPage.email.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  await expect.poll(() => loginPage.password.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
});

Then('I see the error {string}', async ({ loginPage }, error: string) => {
  await expect(loginPage.error).toHaveText(error);
});

Then('I stay on the login page', async ({ page }) => {
  await expect(page).toHaveURL(/\/login$/);
});
