import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

import { amountInput, chooseRadio, openPage, test } from './fixtures';

const CSP_LINE = /Content-Security-Policy: (?<policy>.+)/u;
const THEME = /^(?:dark|light)$/u;
const HEADERS_FILE = new URL('../public/_headers', import.meta.url);
// eslint-disable-next-line security/detect-non-literal-fs-filename -- A fixed file in this repository.
const headers = readFileSync(HEADERS_FILE, 'utf8');
const policy = CSP_LINE.exec(headers)?.groups?.['policy'] ?? '';

const recordViolations = () => {
  const recorded: string[] = [];

  Object.defineProperty(globalThis, '__violations', { value: recorded });
  document.addEventListener('securitypolicyviolation', (event) => {
    recorded.push(
      `${event.violatedDirective} ${event.blockedURI} ${event.sourceFile}:${String(event.lineNumber)} ${event.sample}`,
    );
  });
};

test.describe('content security policy', () => {
  test('the app runs under the production CSP without violations', async ({
    page,
  }) => {
    expect(policy).not.toBe('');

    // Vite preview does not read _headers, so the policy is added here.
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') {
        await route.continue();
        return;
      }

      const response = await route.fetch();

      await route.fulfill({
        headers: { ...response.headers(), 'content-security-policy': policy },
        response,
      });
    });
    await page.addInitScript(recordViolations);

    await openPage(page, '/?preset=iksa');
    await page.getByRole('button', { name: 'Јазик' }).click();
    await expect(page.getByRole('menu', { name: 'Јазик' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'Јазик' })).toBeHidden();
    await chooseRadio(page, 'Е-УКИМ');
    await amountInput(page).fill('400');
    await page.evaluate(async () => document.fonts.ready);

    const violations = await page.evaluate(
      () => (globalThis as unknown as { __violations: string[] }).__violations,
    );

    expect(violations).toEqual([]);
    // The inline theme script ran (it is allowed by its hash).
    await expect(page.locator('html')).toHaveAttribute('data-kb-theme', THEME);
    // Inter is self-hosted and loaded, including the Cyrillic subset.
    expect(
      await page.evaluate(() =>
        document.fonts.check('16px "Inter Variable"', 'Ѓ'),
      ),
    ).toBe(true);
  });
});
