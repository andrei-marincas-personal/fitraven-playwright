import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly path = '/login';
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly showPassword: Locator;
  readonly submit: Locator;
  readonly createAccount: Locator;
  readonly forgotPassword: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { level: 1 });
    this.email = main.getByRole('textbox', { name: 'Email address' });
    this.password = main.getByRole('textbox', { name: /^Password/ });
    this.showPassword = main.getByRole('button', { name: /show password|hide password/i });
    this.submit = main.getByRole('button', { name: 'Log in', exact: true });
    this.createAccount = main.getByRole('button', { name: 'Create an account' });
    this.forgotPassword = main.getByRole('button', { name: 'Forgot password?' });
    this.error = page.getByRole('alert').filter({ hasText: /\S/ });
  }

  async expectLoaded() {
    await expect(this.heading).toHaveText('Welcome back.');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  /**
   * Same as login(), for real credentials. fill() writes its value into the step title, and the HTML
   * report is published, so the values are set in the browser instead.
   */
  async loginWithoutLogging(email: string, password: string) {
    await this.setValue(this.email, email);
    await this.setValue(this.password, password);
    await this.submit.click();
  }

  /** Empties the form if it is still open, so a failure snapshot cannot contain the credentials. */
  async clearCredentials() {
    for (const input of [this.email, this.password]) {
      await input.evaluateAll((els) => els.forEach((el) => ((el as HTMLInputElement).value = '')));
    }
  }

  private async setValue(input: Locator, value: string) {
    await input.evaluate((el: HTMLInputElement, text) => {
      // React tracks the value property, so use the native setter and then notify it.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(el, text);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }
}
