import { test as base, type Fixtures, type Page, type PlaywrightTestArgs } from '@playwright/test';
import { autoDismissCookieNotice } from '../pages/BasePage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { PricingPage } from '../pages/PricingPage';
import { ContactPage } from '../pages/ContactPage';

export type Pages = {
  /** A raw page with the cookie banner dismissed automatically, for tests that visit any URL. */
  pageWithoutCookieNotice: Page;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  pricingPage: PricingPage;
  contactPage: ContactPage;
};

// Every page object dismisses the cookie banner automatically, so tests stay focused on behaviour.
async function withCookies<T extends { autoDismissCookies(): Promise<void> }>(po: T) {
  await po.autoDismissCookies();
  return po;
}

/** Shared by the Playwright specs and the Gherkin (playwright-bdd) steps. */
// `{}` (no worker fixtures) is Playwright's own default for this type parameter.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export const pageFixtures: Fixtures<Pages, {}, PlaywrightTestArgs> = {
  pageWithoutCookieNotice: async ({ page }, use) => {
    await autoDismissCookieNotice(page);
    await use(page);
  },
  homePage: async ({ page }, use) => use(await withCookies(new HomePage(page))),
  loginPage: async ({ page }, use) => use(await withCookies(new LoginPage(page))),
  registerPage: async ({ page }, use) => use(await withCookies(new RegisterPage(page))),
  pricingPage: async ({ page }, use) => use(await withCookies(new PricingPage(page))),
  contactPage: async ({ page }, use) => use(await withCookies(new ContactPage(page))),
};

export const test = base.extend<Pages>(pageFixtures);

export { expect } from '@playwright/test';
