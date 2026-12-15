import { test, expect } from '../../fixtures/test';

test.describe('Home page', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('loads with the hero and a descriptive title @smoke', async ({ homePage, page }) => {
    await homePage.expectLoaded();
    await expect(page).toHaveTitle(/Fitraven/);
  });

  test('header "Log in" opens the login page @smoke', async ({ homePage, loginPage, isMobile }) => {
    test.skip(isMobile, 'Header buttons are collapsed on small screens');
    await homePage.headerLogin.click();
    await loginPage.expectLoaded();
    // The landing page swaps views in place (/?view=Login) instead of routing to /login.
    await expect(loginPage.page).toHaveURL(/view=Login/);
  });

  test('header "Register" opens the sign-up page', async ({ homePage, registerPage, isMobile }) => {
    test.skip(isMobile, 'Header buttons are collapsed on small screens');
    await homePage.headerRegister.click();
    await registerPage.expectLoaded();
  });

  test('"See plans" link opens pricing', async ({ page, pricingPage }) => {
    await page.getByRole('main').getByRole('link', { name: 'See plans' }).click();
    await pricingPage.expectLoaded();
  });
});

test.describe('Cookie notice', () => {
  // Deliberately uses the raw page (no auto-dismiss handler) to test the banner itself.
  test('"Essential only" hides the banner and the choice survives a reload', async ({ page }) => {
    await page.goto('/');
    const notice = page.getByRole('region', { name: 'Cookie notice' });
    await expect(notice).toBeVisible();
    await notice.getByRole('button', { name: 'Essential only' }).click();
    await expect(notice).toBeHidden();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(notice).toBeHidden();
  });
});
