# Test Strategy: FitRaven

## 1. Product under test
[FitRaven](https://fitraven.app) is a fitness app (training, nutrition, community) built with Next.js,
deployed on Cloudflare Workers, backed by a Postgres database, and shipped as a PWA and as native apps (Capacitor).

This suite tests it **black-box**: only through the public website and HTTP API, the same way a user or
an external client would. It does not depend on the application's source code.

## 2. Objectives
- Catch regressions in the critical public journeys before users do.
- Verify that the API enforces its contracts and security rules (validation, same-origin checks).
- Track accessibility against WCAG 2.1 AA.

## 3. Scope

### In scope
| Area | What is covered | Type |
|---|---|---|
| Landing page | Hero, navigation, CTAs, cookie consent persistence | E2E |
| Login | Required fields, email format, password visibility, wrong credentials, throttling message | E2E |
| Register | Form fields, required terms consent, navigation | E2E |
| Pricing | Plans and prices, audience switch, CTA to sign-up | E2E |
| Contact | Topic dropdown, successful submission, server error handling | E2E (mocked API) |
| Public API | App version, session, password sign-in validation and CSRF check, contact validation | API |
| App after login | Session persistence, Today dashboard, navigation, profile, weekly plan | E2E (read-only) |
| Access control | Private pages and API endpoints reject visitors without a session | E2E, API |
| Accessibility | 5 public pages, WCAG 2.1 A/AA, serious and critical impact | a11y (axe-core) |

### Out of scope (and why)
| Area | Reason |
|---|---|
| Creating real accounts | Sign-up is protected by Cloudflare Turnstile; creating accounts would pollute production data. |
| Sending real contact messages | Every message emails the support team; the UI flow is tested with a mocked API instead. |
| Payments (Stripe, RevenueCat) | Real money and store sandboxes; needs a dedicated test environment. |
| Native iOS/Android shells | Require device tooling (Appium or XCUITest); the web layer is covered via mobile viewports. |
| Load and performance | Separate concern; candidates are k6 and Lighthouse CI. |

## 4. Approach

### Test levels
- **API tests** (`tests/api`): fast, no browser, contract and security checks.
- **E2E tests** (`tests/e2e`): user journeys in a real browser.
- **Accessibility tests** (`tests/a11y`): automated axe-core scans.
- **BDD scenarios** (`tests/bdd`): the login journey written in Gherkin (Given/When/Then), readable by
  product owners and business analysts. `playwright-bdd` compiles the `.feature` files into Playwright tests,
  so they run in the same runner, reports and CI as everything else, with the same page objects.

### Production-safe by design
The suite runs against production, so every test must leave no trace:
- Only reserved `@example.com` addresses (RFC 2606) are used, made unique per run.
- Requests that would store data or send email are **mocked** with `page.route()`.
- Authenticated tests use a dedicated test account and are **read-only**: a fixture blocks every write request at
  network level. Without credentials these tests are left out, so anyone can run the rest of the suite.
- Traces, screenshots and videos are off for authenticated tests, because the HTML report is public.
- API validation tests only send payloads that the server rejects before storing anything.
- The real wrong-password test runs **once per suite** (desktop only) to stay far below the login throttle.

### Design patterns
- **Page Object Model** (`pages/`): selectors and actions live in one place.
- **Custom fixtures** (`fixtures/test.ts`): page objects are injected into tests.
- **Role-based locators** (`getByRole`): tests use what assistive technology sees, which makes them
  resilient to styling changes and checks accessibility at the same time.
- **`addLocatorHandler`**: the cookie banner is dismissed automatically whenever it appears.
- **Data-driven tests** for pricing plans and API validation cases.

## 5. Environments and browsers
| Project | Device | Runs |
|---|---|---|
| `api` | none (HTTP) | local and CI |
| `bdd` | Desktop Chrome (Gherkin scenarios) | local and CI |
| `desktop-chrome` | Desktop Chrome | local and CI |
| `mobile-chrome` | Pixel 7 | local and CI |
| `client-login`, `authenticated` | Desktop Chrome, logged in | local and CI, when a test account is configured |
| `mobile-safari` | iPhone 14 (WebKit) | CI |

`BASE_URL` selects the environment (production by default; a preview or staging URL works the same way).

## 6. CI/CD
GitHub Actions (`.github/workflows/e2e.yml`) runs:
- on every push and pull request,
- on demand against any URL (`workflow_dispatch`).

Failures keep a trace, a screenshot and a video. The HTML report is published to GitHub Pages.

## 7. Entry and exit criteria
- **Entry:** the target environment responds to `/api/app-version`.
- **Exit:** all tests pass; every known issue has a bug report in `docs/bug-reports/`.

## 8. Defect management
Each defect gets a report in `docs/bug-reports/` with severity, steps to reproduce, expected and actual
results, and evidence. Known, reported issues are excluded from automated checks explicitly (never silently)
and appear as annotations in the HTML report.

## 9. Risks
| Risk | Mitigation |
|---|---|
| Copy changes break text assertions | Assert on roles and stable labels; use regexes for marketing copy. |
| Testing production can trigger rate limits | Few real failing requests; mock the rest. |
| Third-party scripts (Turnstile, analytics) slow pages down | Avoid `networkidle`; wait for specific UI states. |
| Flaky network in CI | 2 retries in CI, trace on the first retry. |
| Bot protection blocks the CI browsers | Each run allows its own runner's IP in Cloudflare and removes it at the end; protection stays on for everyone else. |

## 10. Roadmap
- Role-based access checks with a second test account (client and coach).
- Visual regression (`toHaveScreenshot`) with baselines generated in CI.
- Tests against a staging environment with Turnstile test keys, to cover sign-up end to end.
- Performance budgets with Lighthouse CI.
