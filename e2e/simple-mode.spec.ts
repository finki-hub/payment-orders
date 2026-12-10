import { expect } from '@playwright/test';

import { amountInput, fieldText, openPage, test, textbox } from './fixtures';

const PURPOSE_WARNING = /Шифра/u;
const TOGGLE = 'Напредни опции';
const DESCRIPTION = 'Опис на плаќањето (информација од плаќачот за примачот)';

test.use({ advanced: false });

test.describe('simple mode', () => {
  test('a preset with fixed values asks only for the name and ЕМБГ', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa');

    const editor = page.getByRole('region', { exact: true, name: 'Податоци' });

    await expect(editor.getByRole('textbox')).toHaveCount(2);
    await expect(textbox(page, 'Наименување на плаќачот')).toBeVisible();
    await expect(textbox(page, 'Даночен број на плаќачот')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Шифра' })).toHaveCount(0);
    await expect(page.locator('summary', { hasText: 'Примач' })).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: 'Сподели шаблон' }),
    ).toHaveCount(0);
    await expect(page.getByText('Наслов над налогот')).toHaveCount(0);
    expect(await fieldText(page, 'amount')).toBe('MKD**750,00');
  });

  test('a preset without an amount also asks for it', async ({ page }) => {
    await openPage(page, '/?preset=participation');
    await expect(amountInput(page)).toBeVisible();
    await amountInput(page).fill('1200');
    expect(await fieldText(page, 'amount')).toBe('MKD**1200,00');
  });

  test('advanced mode shows everything and is remembered', async ({ page }) => {
    await openPage(page, '/?preset=iksa');
    await page.getByRole('switch', { name: TOGGLE }).check();
    await expect(textbox(page, DESCRIPTION)).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Шифра' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Сподели шаблон' }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole('switch', { name: TOGGLE })).toBeChecked();
    await page.getByRole('switch', { name: TOGGLE }).uncheck();
    await expect(textbox(page, DESCRIPTION)).toHaveCount(0);
  });

  test('the blank КТБ always shows every field', async ({ page }) => {
    await openPage(page, '/?preset=blank');
    await expect(page.getByRole('switch', { name: TOGGLE })).toHaveCount(0);
    await expect(page.locator('summary', { hasText: 'Примач' })).toBeVisible();
  });

  test('a warning on a hidden field opens advanced mode at that field', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa&purposeCode=ZZ');
    await page.getByRole('button', { name: PURPOSE_WARNING }).first().click();
    await expect(page.getByRole('switch', { name: TOGGLE })).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Шифра' })).toBeFocused();
  });

  test('switching modes does not move the fields above', async ({ page }) => {
    await openPage(page, '/?preset=iksa');

    // Position in the document, so scrolling to the switch does not count.
    const name = textbox(page, 'Наименување на плаќачот');
    const top = async () =>
      name.evaluate((element) => element.getBoundingClientRect().top + scrollY);
    const before = await top();

    await page.getByRole('switch', { name: TOGGLE }).check();
    await expect(textbox(page, DESCRIPTION)).toBeVisible();
    expect(await top()).toBe(before);

    await page.getByRole('switch', { name: TOGGLE }).uncheck();
    await expect(textbox(page, DESCRIPTION)).toHaveCount(0);
    expect(await top()).toBe(before);
  });
});
