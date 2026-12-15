import { test as bddBase, createBdd } from 'playwright-bdd';
import { pageFixtures, type Pages } from '../../../fixtures/test';

// The same page objects as the Playwright specs, on top of the playwright-bdd test runner.
export const test = bddBase.extend<Pages>(pageFixtures);
export const { Given, When, Then } = createBdd(test);
