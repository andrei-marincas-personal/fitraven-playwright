import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The app after login: the sidebar shared by every section, plus the Today dashboard. */
export class AppPage extends BasePage {
  readonly path = '/today';
  readonly main: Locator;
  readonly mainNav: Locator;
  readonly profile: Locator;
  readonly logOut: Locator;
  readonly weekDays: Locator;

  constructor(page: Page) {
    super(page);
    this.main = page.getByRole('main');
    this.mainNav = page.getByRole('navigation', { name: 'Main navigation' });
    this.profile = page.getByRole('button', { name: /View your profile/ });
    this.logOut = page.getByRole('button', { name: 'Log out' });
    this.weekDays = this.main.getByRole('group', { name: /training schedule/ }).getByRole('button');
  }

  async expectLoaded() {
    await expect(this.page).toHaveTitle(/^Today/);
    await expect(this.mainNav).toBeVisible();
  }

  async openSection(name: string) {
    await this.mainNav.getByRole('button', { name }).click();
  }
}
