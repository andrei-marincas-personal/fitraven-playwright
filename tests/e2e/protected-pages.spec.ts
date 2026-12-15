import { test, expect } from '../../fixtures/test';

test('a visitor who opens /today directly gets the login form, not the app', async ({ loginPage, page }) => {
  await page.goto('/today');
  await loginPage.expectLoaded();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeHidden();
});
