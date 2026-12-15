import { test, expect } from '../../fixtures/test';

const memberPlans = [
  { name: 'Free', price: '€0' },
  { name: 'Pro Monthly', price: '€1.99' },
  { name: 'Pro Yearly', price: '€19.99' },
];

test.describe('Pricing', () => {
  test.beforeEach(async ({ pricingPage }) => {
    await pricingPage.goto();
    await pricingPage.expectLoaded();
  });

  for (const { name, price } of memberPlans) {
    test(`member plan "${name}" shows ${price} @smoke`, async ({ pricingPage }) => {
      const plan = pricingPage.plan(name);
      await expect(plan).toBeVisible();
      await expect(plan.getByRole('strong').first()).toHaveText(price);
    });
  }

  test('audience switch toggles between members and coaches', async ({ pricingPage }) => {
    await expect(pricingPage.forMembers).toHaveAttribute('aria-pressed', 'true');
    await pricingPage.forCoaches.click();
    await expect(pricingPage.forCoaches).toHaveAttribute('aria-pressed', 'true');
    await expect(pricingPage.forMembers).toHaveAttribute('aria-pressed', 'false');
  });

  test('"Create free account" leads to sign-up', async ({ pricingPage, registerPage }) => {
    await pricingPage.plan('Free').getByRole('button', { name: 'Create free account' }).click();
    await registerPage.expectLoaded();
  });
});
