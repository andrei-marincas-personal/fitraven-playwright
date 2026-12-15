import { test, expect } from '../../fixtures/authenticated';

// Only stable page structure is checked: workouts and meals change from week to week.
const sections = [
  { name: 'Community', title: /^Community/, tabs: 'Community sections', tab: 'Posts' },
  { name: 'Training', title: /^Training/, tabs: 'Page sections', tab: 'My plan' },
  { name: 'Nutrition', title: /^Nutrition/, tabs: 'Page sections', tab: 'Plan' },
  { name: 'Progress', title: /^Progress/, tabs: 'Choose progress period', tab: 'This week' },
];

test.describe('App navigation', () => {
  test.beforeEach(async ({ appPage }) => {
    await appPage.goto();
    await appPage.expectLoaded();
  });

  for (const { name, title, tabs, tab } of sections) {
    test(`"${name}" opens its section`, async ({ appPage, page }) => {
      await appPage.openSection(name);
      await expect(page).toHaveTitle(title);
      await expect(appPage.main.getByRole('navigation', { name: tabs }).getByRole('button', { name: tab, exact: true })).toBeVisible();
    });
  }

  test('a client without a coach does not see "My Coach" in the menu', async ({ appPage }) => {
    await expect(appPage.mainNav.getByRole('button')).toHaveText(['Today', 'Community', 'Training', 'Nutrition', 'Progress']);
  });

  test('the profile opens from the sidebar', async ({ appPage, page }) => {
    await appPage.profile.click();
    await expect(page).toHaveTitle(/^Profile/);
    await expect(appPage.main.getByRole('button', { name: 'Edit profile' })).toBeVisible();
  });

  test('the training plan can be browsed week by week', async ({ appPage }) => {
    await appPage.openSection('Training');
    const weeks = appPage.main.getByRole('navigation', { name: 'Training weeks' });
    const currentWeek = weeks.getByRole('strong');
    await expect(currentWeek).toHaveText('This week');
    await weeks.getByRole('button', { name: 'Next training week' }).click();
    await expect(currentWeek).toHaveText('Next week');
    await weeks.getByRole('button', { name: 'Previous training week' }).click();
    await expect(currentWeek).toHaveText('This week');
  });
});
