import { expect, type Page } from '@playwright/test';

/** The cookie banner can appear at any time; dismiss it whenever it blocks an action. */
export async function autoDismissCookieNotice(page: Page) {
  await page.addLocatorHandler(page.getByRole('region', { name: 'Cookie notice' }), async (notice) => {
    await notice.getByRole('button', { name: 'Essential only' }).click();
  });
}

export abstract class BasePage {
  abstract readonly path: string;

  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(this.path);
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(new RegExp(`${this.path}$`));
  }

  async autoDismissCookies() {
    await autoDismissCookieNotice(this.page);
  }
}
