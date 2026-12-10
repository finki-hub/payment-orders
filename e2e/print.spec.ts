import type { Buffer } from 'node:buffer';

import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const IKSA = '/?preset=iksa';
const SHEET = '#print-sheet';

const pageCount = (pdf: Buffer): number =>
  (pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/gu) ?? []).length;

test.describe('printing', () => {
  test('print media shows only the sheet', async ({ page }) => {
    await openPage(page, IKSA);
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator(SHEET)).toBeVisible();
    await expect(page.locator('#print-sheet svg')).toHaveCount(1);
    await expect(page.locator('main')).toBeHidden();
    await expect(page.locator('header')).toBeHidden();
    await expect(page.locator('footer')).toBeHidden();
    await expect(page.locator(SHEET)).toContainText('Уплатница за ИКСА');
    // Placeholders are not printed by default.
    await expect(page.locator('#print-sheet [data-placeholder]')).toHaveCount(
      0,
    );
  });

  test('"Упатства во празните полиња" prints the grey placeholders', async ({
    page,
  }) => {
    await openPage(page, IKSA);
    await page.getByLabel('Упатства во празните полиња').check();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#print-sheet [data-placeholder]')).toHaveCount(
      2,
    );
  });

  // page.pdf() is Chromium-only; the firefox project skips @pdf tests.
  test(
    'the form prints on one A4 landscape page',
    { tag: '@pdf' },
    async ({ page }) => {
      await openPage(page, IKSA);
      await page.evaluate(() => document.fonts.ready);
      const pdf = await page.pdf({
        preferCSSPageSize: true,
        printBackground: true,
      });

      expect(pageCount(pdf)).toBe(1);
    },
  );

  test('the heading can be turned off', async ({ page }) => {
    await openPage(page, IKSA);
    await page.getByLabel('Наслов над налогот').uncheck();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator(SHEET)).not.toContainText('Уплатница:');
  });
});
