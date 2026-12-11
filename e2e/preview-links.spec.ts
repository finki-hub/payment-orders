import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const ACTIVE = /is-active/u;
const EDITABLE = /is-editable/u;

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
