import {
  test as base,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';

export const PERSONAL = {
  account: '250120000058984',
  embg: '0101990450006',
  name: 'Ана Анева',
} as const;

// Captures clipboard writes, so tests can read what was copied without
// clipboard permissions. Most tests edit every field, so they start in
// advanced mode; `test.use({ advanced: false })` starts in simple mode.
export const test = base.extend<{ advanced: boolean }>({
  advanced: [true, { option: true }],
  page: async ({ advanced, page }, use) => {
    if (advanced) {
      await page.addInitScript(() => {
        localStorage.setItem('finki-hub-payment-orders:advanced', '1');
      });
    }
    await page.addInitScript(() => {
      const copied: string[] = [];

      Object.defineProperty(globalThis, '__copied', { value: copied });
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: (text: string) => {
            copied.push(text);

            return Promise.resolve();
          },
        },
      });
    });
    await use(page);
  },
});

export const copiedTexts = (page: Page): Promise<string[]> =>
  page.evaluate(
    () => (globalThis as unknown as { __copied: string[] }).__copied,
  );

export const preview = (page: Page): Locator => page.getByTestId('preview');

export const previewField = (page: Page, id: string): Locator =>
  preview(page).locator(`g[data-field="${id}"]`);

// The text drawn for a field, with cell characters joined.
export const fieldText = async (
  page: Page,
  id: string,
  separator = '',
): Promise<string> => {
  const texts = await previewField(page, id).locator('text').allTextContents();

  return texts.join(separator);
};

export const openPage = async (page: Page, path = '/') => {
  await page.goto(path);
  await expect(
    page.getByRole('heading', { exact: true, level: 2, name: 'Уплатници' }),
  ).toBeVisible();
};

export const textbox = (page: Page, name: string): Locator =>
  page.getByRole('textbox', { exact: true, name });

export const amountInput = (page: Page): Locator =>
  page.getByRole('textbox', { exact: true, name: 'Износ' });

// Radios are visually hidden inside their labels, so click the label.
export const chooseRadio = async (page: Page, name: string) => {
  await page
    .locator('label')
    .filter({ has: page.getByRole('radio', { exact: true, name }) })
    .click();
  await expect(page.getByRole('radio', { exact: true, name })).toBeChecked();
};
