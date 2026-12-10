import { expect } from '@playwright/test';

import presetsJson from '../src/data/finki-presets.json' with { type: 'json' };
import {
  amountInput,
  chooseRadio,
  fieldText,
  openPage,
  test,
  textbox,
} from './fixtures';

type Preset = {
  account: 'finki' | 'ukim';
  amount: null | string;
  description: null | string;
  id: string;
  revenueCode: string;
  title: string;
};

const presets = presetsJson.presets as Preset[];

test.describe('presets', () => {
  for (const preset of presets) {
    test(`${preset.id} fills the preview`, async ({ page }) => {
      await openPage(page);
      await chooseRadio(page, preset.title);
      expect(new URL(page.url()).search).toBe(`?preset=${preset.id}`);

      expect(await fieldText(page, 'payeeAccount')).toBe('MK07100000000063095');
      expect(await fieldText(page, 'budgetUserAccount')).toBe(
        presetsJson.budgetUserAccounts[preset.account].number
          .split('')
          .join(' '),
      );
      expect(await fieldText(page, 'revenueCode')).toBe(preset.revenueCode);
      expect(await fieldText(page, 'programme')).toBe('41');
      expect(await fieldText(page, 'purposeCode')).toBe('STDY');
      expect(await fieldText(page, 'amount')).toBe(
        preset.amount === null ? 'MKD' : `MKD**${preset.amount}`,
      );
      expect(await fieldText(page, 'description', ' ')).toBe(
        preset.description ?? '',
      );
    });
  }

  test('blank КТБ has only the Treasury payee', async ({ page }) => {
    await openPage(page, '/?preset=iksa');
    await chooseRadio(page, 'Празен КТБ');

    expect(await fieldText(page, 'payeeAccount')).toBe('MK07100000000063095');
    expect(await fieldText(page, 'payeeName')).toBe(
      'Трезор на Министерството за финансии',
    );
    expect(await fieldText(page, 'revenueCode')).toBe('');
    expect(await fieldText(page, 'budgetUserAccount')).toBe('');
  });

  test('editing updates the preview and reset restores the preset', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa');
    await amountInput(page).fill('1.000,5');
    expect(await fieldText(page, 'amount')).toBe('MKD**1000,50');

    await textbox(page, 'Наименување на плаќачот').fill('Ана Анева');
    await page
      .getByRole('button', { name: 'Врати ги вредностите од шаблонот' })
      .click();
    expect(await fieldText(page, 'amount')).toBe('MKD**750,00');
    await expect(textbox(page, 'Наименување на плаќачот')).toHaveValue(
      'Ана Анева',
    );
  });

  test('warnings show next to the field and in the summary', async ({
    page,
  }) => {
    await openPage(page, '/?preset=iksa');
    await textbox(page, 'Даночен број на плаќачот').fill('0101990450007');

    const taxId = textbox(page, 'Даночен број на плаќачот');

    await expect(taxId).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#validation-summary')).toContainText(
      'Контролната цифра на ЕМБГ',
    );
    await expect(
      page.getByRole('button', { exact: true, name: 'Печати' }),
    ).toBeEnabled();
  });

  test('e-banking values can be copied', async ({ page }) => {
    await openPage(page, '/?preset=e-ukim');
    await page
      .getByRole('button', { name: 'Копирај: Сметка на примачот (IBAN)' })
      .click();
    await expect(page.getByTestId('live-region')).toContainText(
      'Копирано: Сметка на примачот (IBAN)',
    );

    const copied = await page.evaluate(
      () => (globalThis as unknown as { __copied: string[] }).__copied,
    );

    expect(copied).toEqual(['MK07100000000063095']);

    const button = page.getByRole('button', {
      name: 'Копирај: Сметка на примачот (IBAN)',
    });

    await expect(button).toHaveAttribute('data-copied', 'true');
    await expect(button).toContainText('Копирано');
    // The confirmation goes away after about two seconds.
    await expect(button).not.toHaveAttribute('data-copied', 'true', {
      timeout: 4_000,
    });
    await expect(button).toContainText('Копирај');
  });

  test('the remember checkbox does not move the page', async ({ page }) => {
    await openPage(page, '/?preset=iksa');

    const editor = page.getByRole('region', { exact: true, name: 'Податоци' });
    const before = await editor.boundingBox();

    await page.getByLabel('Запомни ги моите податоци на овој уред').check();
    await expect(
      page.getByRole('button', { name: 'Избриши ги' }),
    ).toBeVisible();

    const after = await editor.boundingBox();

    expect(after?.height).toBe(before?.height);
  });
});
