import { test, expect } from '../../fixtures/authenticated';

test.describe('Today dashboard', () => {
  test.beforeEach(async ({ appPage }) => {
    await appPage.goto();
    await appPage.expectLoaded();
  });

  test('a logged-in client sees the app instead of the login form', async ({ appPage, loginPage }) => {
    await expect(appPage.profile).toBeVisible();
    await expect(appPage.logOut).toBeVisible();
    await expect(loginPage.password).toBeHidden();
  });

  test('the session survives a page reload', async ({ appPage, page }) => {
    await page.reload();
    await appPage.expectLoaded();
    await expect(appPage.profile).toBeVisible();
  });

  test('the weekly plan shows seven days and marks today once', async ({ appPage }) => {
    await expect(appPage.weekDays).toHaveCount(7);
    await expect(appPage.weekDays.and(appPage.page.getByRole('button', { name: /, today$/ }))).toHaveCount(1);
  });
});
