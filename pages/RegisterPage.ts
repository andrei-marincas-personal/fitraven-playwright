import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly path = '/register';
  readonly heading: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly terms: Locator;
  readonly logIn: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { level: 1 });
    this.firstName = main.getByRole('textbox', { name: 'First name' });
    this.lastName = main.getByRole('textbox', { name: 'Last name' });
    this.email = main.getByRole('textbox', { name: 'Email address' });
    this.password = main.getByRole('textbox', { name: /^Password/ });
    this.confirmPassword = main.getByRole('textbox', { name: 'Confirm password' });
    this.terms = main.getByRole('checkbox', { name: /I am at least 16/ });
    this.logIn = main.getByRole('button', { name: 'Log in', exact: true });
  }

  async expectLoaded() {
    await expect(this.heading).toHaveText('Make room for your progress.');
  }
}
