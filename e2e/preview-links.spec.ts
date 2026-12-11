import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const ACTIVE = /is-active/u;
const EDITABLE = /is-editable/u;
const WARNING = /has-warning/u;

test.describe('preview links', () => {
  test('focusing a field lights up its box, and clicking a box focuses its field', async ({
    page,
  }) => {
    await openPage(page, '/iksa/');
    const preview = page.getByTestId('preview');

    await page.locator('#field-payerName').focus();
    await expect(preview.locator('[data-frame="payerName"]')).toHaveClass(
      ACTIVE,
    );

    await preview.locator('[data-frame="payerTaxId"] rect').first().click();
    await expect(page.locator('#field-payerTaxId')).toBeFocused();
    await expect(preview.locator('[data-frame="payerTaxId"]')).toHaveClass(
      ACTIVE,
    );
  });

  test('a field with a warning is outlined on the preview', async ({
    page,
  }) => {
    await openPage(page, '/iksa/');
    const box = page.getByTestId('preview').locator('[data-frame="amount"]');

    await expect(box).not.toHaveClass(WARNING);
    await page.locator('#field-amount').fill('750,0001');
    await expect(box).toHaveClass(WARNING);
  });

  test.describe('in simple mode', () => {
    test.use({ advanced: false });

    test('fields hidden in simple mode are not clickable', async ({ page }) => {
      await openPage(page, '/iksa/');

      await expect(
        page.getByTestId('preview').locator('[data-frame="payeeAccount"]'),
      ).not.toHaveClass(EDITABLE);
    });
  });
});
