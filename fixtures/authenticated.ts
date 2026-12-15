import { test as base } from './test';
import { AppPage } from '../pages/AppPage';

type AuthenticatedFixtures = {
  readOnly: void;
  appPage: AppPage;
};

/** For tests that run as the logged-in test client. */
export const test = base.extend<AuthenticatedFixtures>({
  // The suite runs against production, so nothing may change the account. Every write is blocked at network
  // level, including the ones the app sends by itself. Only the session check, which is a POST, goes through.
  readOnly: [
    async ({ context }, use) => {
      await context.route('**/*', async (route) => {
        const request = route.request();
        const isRead = ['GET', 'HEAD', 'OPTIONS'].includes(request.method());
        const isSessionCheck = new URL(request.url()).pathname === '/api/auth/session';
        await (isRead || isSessionCheck ? route.continue() : route.abort());
      });
      await use();
    },
    { auto: true },
  ],
  appPage: async ({ page }, use) => {
    const appPage = new AppPage(page);
    await appPage.autoDismissCookies();
    await use(appPage);
  },
});

export { expect } from '@playwright/test';
