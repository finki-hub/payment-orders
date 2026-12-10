import { expect } from '@playwright/test';

import {
  copiedTexts,
  fieldText,
  openPage,
  preview,
  test,
  textbox,
} from './fixtures';

const EDUC = /EDUC/u;
const OPTION_ID = /option/u;
const STDY = /STDY/u;

test.describe('editor', () => {
  test('purpose code combobox suggests codes and is keyboard operable', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa');

    const combobox = page.getByRole('combobox', { name: 'Шифра' });

    await combobox.fill('');
    await combobox.fill('ED');
    await expect(combobox).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('option', { name: EDUC })).toBeVisible();

    await combobox.press('ArrowDown');
    await expect(combobox).toHaveAttribute('aria-activedescendant', OPTION_ID);
    await combobox.press('Enter');
    await expect(combobox).toHaveValue('EDUC');
    await expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(await fieldText(page, 'purposeCode')).toBe('EDUC');

    await combobox.fill('студ');
    await page.getByRole('option', { name: STDY }).click();
    await expect(combobox).toHaveValue('STDY');

    await combobox.fill('AB12');
    await combobox.press('Escape');
    expect(await fieldText(page, 'purposeCode')).toBe('AB12');
  });

  test('the full-size preview opens and closes', async ({ page }) => {
    await openPage(page, '/?preset=iksa');
    await page.getByRole('button', { name: 'Зголеми' }).click();

    const dialog = page.getByRole('dialog', {
      name: 'Преглед во полна големина',
    });

    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('img')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(preview(page)).toBeVisible();
  });

  test('an edited description is shared only after opting in', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa');
    await textbox(
      page,
      'Опис на плаќањето (информација од плаќачот за примачот)',
    ).fill('Уплата за индекс 201234');

    await expect(page.getByTestId('share-fields')).toHaveText(
      'Линкот ќе го отвори шаблонот без измени.',
    );
    await page.getByRole('button', { name: 'Сподели шаблон' }).click();
    await page.getByLabel('Вклучи го и описот').check();
    await expect(page.getByTestId('share-fields')).toContainText(
      'Опис на плаќањето',
    );
    await page.getByRole('button', { name: 'Сподели шаблон' }).click();

    const [withoutDescription = '', withDescription = ''] =
      await copiedTexts(page);

    expect(decodeURIComponent(withoutDescription)).not.toContain('201234');
    expect(decodeURIComponent(withDescription)).toContain('201234');
  });

  test('a preset that needs verification says so in words', async ({
    page,
  }) => {
    await openPage(page, '/?preset=program-specifics');
    await expect(page.getByTestId('verification-note')).toContainText(
      'уште не се потврдени со ФИНКИ',
    );
    await openPage(page, '/?preset=iksa');
    await expect(page.getByTestId('verification-note')).toHaveCount(0);
  });
});
