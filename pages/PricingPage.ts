import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class PricingPage extends BasePage {
  readonly path = '/pricing';
  readonly heading: Locator;
  readonly forMembers: Locator;
  readonly forCoaches: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    const audience = page.getByRole('navigation', { name: 'Plans for' });
    this.forMembers = audience.getByRole('button', { name: 'For members' });
    this.forCoaches = audience.getByRole('button', { name: 'For coaches' });
  }

  async expectLoaded() {
    await expect(this.heading).toHaveText('Simple plans. Start free.');
  }

  plan(name: string) {
    return this.page.getByRole('region', { name, exact: true });
  }
}
