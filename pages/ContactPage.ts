import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
  readonly path = '/contact';
  readonly heading: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly topic: Locator;
  readonly message: Locator;
  readonly send: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { level: 1 });
    this.name = main.getByRole('textbox', { name: 'Your name' });
    this.email = main.getByRole('textbox', { name: 'Email' });
    this.topic = main.getByRole('combobox', { name: 'Topic' });
    this.message = main.getByRole('textbox', { name: 'Message' });
    this.send = main.getByRole('button', { name: 'Send message' });
  }

  async selectTopic(topic: string) {
    await this.topic.click();
    await this.page.getByRole('listbox', { name: 'Topic' }).getByRole('option', { name: topic }).click();
    await expect(this.topic).toHaveText(topic);
  }

  async fillForm(details: { name: string; email: string; topic: string; message: string }) {
    await this.name.fill(details.name);
    await this.email.fill(details.email);
    await this.selectTopic(details.topic);
    await this.message.fill(details.message);
  }

  async expectLoaded() {
    await expect(this.heading).toHaveText('How can we help?');
  }
}
