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
  account: 'finki' | 'municipality' | 'ukim';
  amount: null | string;
  description: null | string;
  id: string;
  programme?: string;
  purposeCode?: null | string;
  revenueCode: string;
  title: string;
};

const presets = presetsJson.presets as Preset[];
const PRESET_TITLE = / · ФИНКИ Хаб \/ Уплатници$/u;

test.describe('presets', () => {
  for (const preset of presets) {
    test(`${preset.id} fills the preview`, async ({ page }) => {
      await openPage(page);
      await chooseRadio(page, preset.title);
      expect(new URL(page.url()).pathname).toBe(`/${preset.id}/`);
      await expect(page).toHaveTitle(PRESET_TITLE);

      expect(await fieldText(page, 'payeeAccount')).toBe('MK07100000000063095');
      expect(await fieldText(page, 'budgetUserAccount')).toBe(
        preset.account === 'municipality'
          ? ''
          : presetsJson.budgetUserAccounts[preset.account].number
              .split('')
              .join(' '),
      );
      expect(await fieldText(page, 'revenueCode')).toBe(preset.revenueCode);
      expect(await fieldText(page, 'programme')).toBe(preset.programme ?? '41');
      expect(await fieldText(page, 'purposeCode')).toBe(
        preset.purposeCode === null ? '' : 'STDY',
      );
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
    await chooseRadio(page, 'Празен налог');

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
    await page.getByRole('button', { name: 'Врати го шаблонот' }).click();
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
      'ЕМБГ не е точен',
    );
    await expect(
      page.getByRole('button', { exact: true, name: 'Печати' }),
    ).toBeEnabled();
  });

  test('e-banking values can be copied', async ({ page }) => {
    await openPage(page, '/?preset=e-ukim');
    await page
      .getByRole('button', { name: 'Копирај: Сметка на примачот' })
      .click();
    await expect(page.getByTestId('live-region')).toContainText(
      'Копирано: Сметка на примачот',
    );

    const copied = await page.evaluate(
      () => (globalThis as unknown as { __copied: string[] }).__copied,
    );

    expect(copied).toEqual(['MK07100000000063095']);

    const button = page.getByRole('button', {
      name: 'Копирај: Сметка на примачот',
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

  test('after a pick, a bar leads down to the form', async ({ page }) => {
    await openPage(page);
    const bar = page.getByTestId('continue-bar');

    await expect(bar).toHaveCount(0);
    await chooseRadio(page, 'ИКСА');
    await expect(bar).toContainText('750 ден.');
    await bar.getByRole('button', { name: 'Продолжи' }).click();
    await expect(page.getByLabel('Наименување на плаќачот')).toBeFocused();
    await expect(bar).toHaveCount(0);
  });
});
