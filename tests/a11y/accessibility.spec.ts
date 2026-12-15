import { test, expect } from '../../fixtures/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/login', '/register', '/pricing', '/contact'];

/**
 * Known, reported issues. Each one is excluded from the scan so it does not hide new regressions,
 * and is listed in the HTML report. Remove the entry once the bug is fixed.
 */
const knownIssues: Record<string, { selector: string; bug: string }[]> = {
  '/': [{ selector: '#cookbook .eyebrow', bug: 'BUG-001: "THE FITRAVEN COOKBOOK" label contrast 2.91:1 (needs 4.5:1)' }],
};

for (const path of pages) {
  test(`${path} has no serious or critical WCAG 2.1 AA violations`, async ({ pageWithoutCookieNotice: page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
    for (const issue of knownIssues[path] ?? []) {
      builder.exclude(issue.selector);
      test.info().annotations.push({ type: 'known issue', description: issue.bug });
    }
    const results = await builder.analyze();
    const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

    await test.info().attach('axe-results.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
    expect(blocking.map((v) => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length} node(s)]`)).toEqual([]);
  });
}
