# FitRaven: Playwright Test Automation

[![E2E tests](https://github.com/andrei-marincas-personal/fitraven-playwright/actions/workflows/e2e.yml/badge.svg)](https://github.com/andrei-marincas-personal/fitraven-playwright/actions/workflows/e2e.yml)

End-to-end, API and accessibility test automation for **[FitRaven](https://fitraven.app)**, a fitness web
app in production (Next.js PWA on Cloudflare). Written in **Playwright + TypeScript**.

**[Latest test report](https://andrei-marincas-personal.github.io/fitraven-playwright/)** ·
**[Test strategy](docs/TEST_STRATEGY.md)** · **[Bug reports](docs/bug-reports/)**

## Highlights
- **58 tests** across E2E, API and accessibility, which make **100+ runs** in CI on desktop Chrome, Android (Pixel 7) and iPhone (WebKit)
- **Page Object Model** with custom fixtures and role-based locators
- **BDD / Gherkin** scenarios ([tests/bdd/login.feature](tests/bdd/login.feature)) with `playwright-bdd`, sharing the same page objects
- **API testing** of validation, sessions and a CSRF (same-origin) check
- **Network mocking** (`page.route`) to test success and error states without side effects in production
- **Accessibility** scans with axe-core against WCAG 2.1 AA. The first run found a real defect: [BUG-001](docs/bug-reports/BUG-001-cookbook-label-contrast.md)
- **CI on GitHub Actions**: every push to `main` and every pull request, on demand against any environment, with the report published to GitHub Pages
- **Authenticated journeys** that log in once and reuse the session (`storageState`), with every write request blocked
- **Static checks**: ESLint (`eslint-plugin-playwright`, no floating promises) and strict TypeScript, both enforced in CI
- **Production-safe**: a dedicated test account, no real emails, few real failed logins

## Tech stack
Playwright · TypeScript · playwright-bdd (Gherkin) · axe-core · ESLint · GitHub Actions · GitHub Pages

## Project structure
```
├── pages/                  # Page Object Model
├── fixtures/test.ts        # custom fixtures that inject page objects
├── tests/
│   ├── e2e/                # user journeys (home, login, register, pricing, contact)
│   ├── authenticated/      # journeys after login, with a dedicated test account
│   ├── bdd/                # Gherkin scenarios (.feature) and step definitions
│   ├── api/                # HTTP API contract and security tests
│   └── a11y/               # axe-core WCAG 2.1 AA scans
├── utils/                  # test data helpers
├── docs/
│   ├── TEST_STRATEGY.md
│   └── bug-reports/
└── .github/workflows/e2e.yml
```

## Getting started
```bash
npm ci
npx playwright install chromium webkit
cp .env.example .env        # optional: another BASE_URL, or a test account for the authenticated tests

npm test                    # everything
npm run test:smoke          # @smoke tests only
npm run test:api            # API tests only
npm run test:bdd            # Gherkin scenarios only
npm run test:a11y           # accessibility scan
npm run test:ui             # Playwright UI mode
npm run report              # open the last HTML report
npm run lint                # ESLint
npm run typecheck           # TypeScript
```

## Example: a Gherkin scenario
```gherkin
Scenario Outline: Errors from the sign-in service are shown to the user
  Given the sign-in service responds with status <status> and the error "<error>"
  When I log in with an unknown email and the password "Whatever123!"
  Then I see the error "<error>"

  Examples:
    | status | error                                       |
    | 429    | Too many attempts. Try again in 15 minutes. |
    | 403    | This account is suspended.                  |
```
The steps live in [tests/bdd/steps/login.steps.ts](tests/bdd/steps/login.steps.ts) and reuse the same `LoginPage` object as the Playwright specs.

## Example: a mocked error state
```ts
test('shows the server message when sign-in is throttled (mocked 429)', async ({ loginPage, page }) => {
  const message = 'Too many attempts. Try again in 15 minutes.';
  await page.route('**/api/auth/password-auth', (route) =>
    route.fulfill({ status: 429, json: { success: false, error: message } }),
  );
  await loginPage.login(uniqueEmail(), 'Whatever123!');
  await expect(loginPage.error).toContainText(message);
});
```

## Design decisions
| Decision | Why |
|---|---|
| Role-based locators instead of CSS or test IDs | They are stable through redesigns, and they check what screen readers see. |
| Mock submissions that store data or send email | Tests run against production and must not leave traces. |
| One real wrong-password attempt per run | Covers the real behaviour without triggering the login throttle. |
| Known accessibility issues excluded explicitly, with a bug ID | CI stays useful (new regressions still fail), and nothing is hidden. |

## Author
Andrei Marincas, QA Engineer
