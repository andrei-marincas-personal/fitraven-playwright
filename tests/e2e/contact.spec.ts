import { test, expect } from '../../fixtures/test';

const message = {
  name: 'QA Automation',
  email: 'qa-e2e@example.com',
  topic: 'Something is broken',
  message: 'Automated test message from the Playwright suite.',
};

test.describe('Contact form', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
    await contactPage.expectLoaded();
  });

  test('topic dropdown lists every support category @smoke', async ({ contactPage, page }) => {
    await contactPage.topic.click();
    const options = page.getByRole('listbox', { name: 'Topic' }).getByRole('option');
    await expect(options).toHaveText([
      'Choose a topic',
      'Account & login',
      'Billing & Pro',
      'Something is broken',
      'Partnership',
      'Legal & privacy',
      'Something else',
    ]);
    await expect(options.first()).toBeDisabled();
  });

  test('a valid message is sent and confirmed (API mocked)', async ({ contactPage, page }) => {
    // Mocked so the suite never sends real emails to the support inbox.
    const request = page.waitForRequest('**/api/contact');
    await page.route('**/api/contact', (route) => route.fulfill({ status: 200, json: { success: true } }));

    await test.step('fill in and send the form', async () => {
      await contactPage.fillForm(message);
      await contactPage.send.click();
    });

    await test.step('the request carries the form data', async () => {
      expect((await request).postDataJSON()).toMatchObject({
        name: message.name,
        email: message.email,
        message: message.message,
      });
    });

    await test.step('a confirmation is shown', async () => {
      const confirmation = page.getByRole('main').getByRole('status');
      await expect(confirmation.getByRole('heading', { name: 'Message sent' })).toBeVisible();
      await expect(confirmation).toContainText(message.email);
      await expect(confirmation.getByRole('button', { name: 'Send another message' })).toBeVisible();
    });
  });

  test('shows the server error when the API rejects the message (mocked 429)', async ({ contactPage, page }) => {
    const error = 'We got several messages from you already.';
    await page.route('**/api/contact', (route) => route.fulfill({ status: 429, json: { error } }));

    await contactPage.fillForm(message);
    await contactPage.send.click();

    await expect(page.getByText(error)).toBeVisible();
    await expect(contactPage.send).toBeVisible();
  });
});
