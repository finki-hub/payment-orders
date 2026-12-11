import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const PARTICIPATION = /Participation/u;

test.describe('language', () => {
  test('switching to English translates the page but not the order', async ({
    page,
  }) => {
    await openPage(page, '/?preset=participation');
    await page.getByTestId('language-select').selectOption('en');

    await expect(
      page.getByRole('heading', { exact: true, level: 2, name: 'Payments' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(
      'Payment slip for Participation · FINKI Hub / Payments',
    );
    await expect(page.getByLabel('Payer name')).toBeVisible();
    await expect(
      page.getByRole('radio', { name: PARTICIPATION }),
    ).toBeChecked();
    await expect(page.getByRole('contentinfo')).toContainText(
      'NBRM instructions',
    );

    // Warnings follow the language too.
    await page
      .getByRole('textbox', { exact: true, name: 'Amount' })
      .fill('750,0001');
    await expect(page.locator('#validation-summary')).toContainText(
      'at most two decimals',
    );

    // The drawn order keeps its Macedonian labels.
    await expect(page.getByTestId('preview')).toContainText(
      'Наименување на плаќачот',
    );
  });

  test('the choice is remembered', async ({ page }) => {
    await openPage(page);
    await page.getByTestId('language-select').selectOption('sq');
    await page.reload();

    await expect(
      page.getByRole('heading', { exact: true, level: 2, name: 'Pagesat' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'sq');
  });
});
