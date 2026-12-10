import type { Buffer } from 'node:buffer';

import { expect } from '@playwright/test';

import { chooseRadio, openPage, test } from './fixtures';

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
    await expect(page.locator(SHEET)).toContainText('Уплатница: ИКСА');
    // Placeholders are not printed by default.
    await expect(page.locator('#print-sheet [data-placeholder]')).toHaveCount(
      0,
    );
  });

  test('"Печати со упатства" prints the grey placeholders', async ({
    page,
  }) => {
    await openPage(page, IKSA);
    await page.getByLabel('Печати со упатства').check();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#print-sheet [data-placeholder]')).toHaveCount(
      2,
    );
  });

  // page.pdf() is Chromium-only; the firefox project skips @pdf tests.
  test(
    '"1 по страница" is one A4 landscape page',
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

  test(
    '"2 копии на A4" is one portrait page with two forms',
    { tag: '@pdf' },
    async ({ page }) => {
      await openPage(page, IKSA);
      await chooseRadio(page, '2 копии на A4');
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('#print-sheet svg')).toHaveCount(2);
      await expect(page.locator('#print-sheet [data-cut-line]')).toHaveCount(1);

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
