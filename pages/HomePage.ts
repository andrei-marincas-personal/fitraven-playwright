import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly path = '/';
  readonly heroHeading: Locator;
  readonly websiteNav: Locator;
  readonly headerLogin: Locator;
  readonly headerRegister: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.websiteNav = page.getByRole('navigation', { name: 'Website navigation' });
    this.headerLogin = page.getByRole('banner').getByRole('button', { name: 'Log in' });
    this.headerRegister = page.getByRole('banner').getByRole('button', { name: 'Register' });
  }

  async expectLoaded() {
    // The heading is split across lines visually, so match words rather than exact spacing.
    await expect(this.heroHeading).toHaveText(/Your routine\.\s*Your people\.\s*Your progress\./);
  }

  navLink(name: string) {
    return this.websiteNav.getByRole('link', { name });
  }
}
