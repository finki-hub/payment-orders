import { expect } from '@playwright/test';

import {
  amountInput,
  copiedTexts,
  openPage,
  PERSONAL,
  test,
  textbox,
} from './fixtures';

const IKSA = '/?preset=iksa';
const PAYER_NAME = 'Наименување на плаќачот';

test.describe('privacy', () => {
  test('personal fields stay out of the URL and the share link', async ({
    page,
  }) => {
    await openPage(page, IKSA);
    await textbox(page, PAYER_NAME).fill(PERSONAL.name);
    await textbox(page, 'Даночен број на плаќачот').fill(PERSONAL.embg);
    await page
      .getByRole('textbox', {
        exact: true,
        name: 'Платежна сметка на плаќачот',
      })
      .fill(PERSONAL.account);
    await amountInput(page).fill('800');

    await page.getByRole('button', { name: 'Сподели шаблон' }).click();
    await expect(page.getByTestId('live-region')).toContainText(
      'Линкот е копиран',
    );

    const [link] = await copiedTexts(page);

    expect(link).toBeDefined();
    const decoded = decodeURIComponent(link ?? '');

    expect(decoded).toContain('preset=iksa');
    expect(decoded).toContain('amount=800');
    for (const value of Object.values(PERSONAL)) {
      expect(decoded).not.toContain(value);
      expect(decodeURIComponent(page.url())).not.toContain(value);
    }
    expect(decoded).not.toContain('payer');
  });

  test('a shared link restores the template without personal fields', async ({
    page,
  }) => {
    await openPage(
      page,
      `/?preset=iksa&amount=800&payerName=${encodeURIComponent(PERSONAL.name)}`,
    );

    await expect(amountInput(page)).toHaveValue('800');
    await expect(textbox(page, PAYER_NAME)).toHaveValue('');
  });

  test('payer details are stored only after opting in, and can be deleted', async ({
    page,
  }) => {
    await openPage(page, IKSA);
    await textbox(page, PAYER_NAME).fill(PERSONAL.name);
    expect(
      await page.evaluate(() =>
        localStorage.getItem('finki-hub-payment-orders:payer'),
      ),
    ).toBeNull();

    await page.getByLabel('Запомни ги моите податоци на овој уред').check();
    await page.reload();
    await expect(textbox(page, PAYER_NAME)).toHaveValue(PERSONAL.name);

    await page.getByRole('button', { name: 'Избриши ги' }).click();
    await expect(textbox(page, PAYER_NAME)).toHaveValue('');
    expect(
      await page.evaluate(() =>
        localStorage.getItem('finki-hub-payment-orders:payer'),
      ),
    ).toBeNull();
  });
});
