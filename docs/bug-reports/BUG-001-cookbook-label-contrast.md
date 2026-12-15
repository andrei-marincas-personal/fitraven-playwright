# BUG-001: Cookbook section label fails colour-contrast (WCAG 2.1 AA)

| Field | Value |
|---|---|
| Severity | Minor (accessibility) |
| Priority | Medium |
| Environment | Production, https://fitraven.app, desktop Chrome 1280×720 |
| Found by | Automated accessibility scan (`tests/a11y/accessibility.spec.ts`, axe-core) |
| Status | Open, excluded from the scan as a known issue |

## Summary
The eyebrow label **"THE FITRAVEN COOKBOOK"** on the home page has a contrast ratio of **2.91:1**.
WCAG 2.1 success criterion 1.4.3 (Contrast, Minimum) requires **4.5:1** for normal-size text.

## Steps to reproduce
1. Open https://fitraven.app/
2. Scroll to the cookbook section.
3. Inspect the label above the section heading, or run `npm run test:a11y` with the known-issue entry removed.

## Expected
Text contrast is at least 4.5:1 against its background.

## Actual
| | |
|---|---|
| Element | `#cookbook > div:nth-child(2) > .eyebrow` |
| Foreground | `#586575` |
| Background | `#171b20` |
| Font | 14px, normal weight |
| Ratio | 2.91:1 |

## Suggested fix
Use a lighter foreground colour for `.eyebrow` on dark backgrounds, for example the secondary text colour
already used elsewhere on the page, and re-run the scan.

## Verification
Remove the `'/'` entry from `knownIssues` in `tests/a11y/accessibility.spec.ts`; the test must pass.
