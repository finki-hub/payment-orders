import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

import { amountInput, openPage, test, textbox } from './fixtures';

const WCAG_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
];

const PREVIEW_LABEL = /Приходна шифра 723012, програма 41\. Износ: 750,00 MKD/u;

type Violation = { id: string; nodes: Array<{ target: unknown[] }> };

const describeViolation = ({ id, nodes }: Violation): string =>
  `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`;

type Scene = { name: string; setup: (page: Page) => Promise<void> };

const IKSA = '/?preset=iksa';

const SCENES: Scene[] = [
  {
    name: 'language menu open',
    setup: async (page) => {
      await openPage(page);
      await page.getByRole('button', { name: 'Јазик' }).click();
      const menu = page.getByRole('menu', { name: 'Јазик' });
      await expect(menu).toBeVisible();
      // Colours are only final once the menu has faded in.
      await menu.evaluate(async (element) =>
        Promise.all(
          element
            .getAnimations({ subtree: true })
            .map(async (animation) => animation.finished),
        ),
      );
    },
  },
  { name: 'blank form', setup: async (page) => openPage(page) },
  { name: 'preset', setup: async (page) => openPage(page, IKSA) },
  {
    name: 'simple mode',
    setup: async (page) => {
      await openPage(page, '/?preset=participation');
      await page.getByRole('switch', { name: 'Напредни опции' }).uncheck();
    },
  },
  {
    name: 'preset with a long title',
    setup: async (page) => openPage(page, '/?preset=program-specifics'),
  },
  {
    name: 'expanded sections with warnings',
    setup: async (page) => {
      await openPage(page, IKSA);
      await page.locator('summary', { hasText: 'Примач' }).click();
      await page.locator('summary', { hasText: 'Датуми' }).click();
      await textbox(page, 'Даночен број на плаќачот').fill('123');
      await amountInput(page).fill('-5');
      await page
        .getByRole('textbox', {
          exact: true,
          name: 'Платежна сметка на буџетскиот корисник',
        })
        .fill('1');
    },
  },
  {
    name: 'purpose-code suggestions open',
    setup: async (page) => {
      await openPage(page, IKSA);
      await page.getByRole('combobox', { name: 'Шифра' }).fill('E');
      await expect(page.getByRole('listbox')).toBeVisible();
    },
  },
  {
    name: 'full-size preview',
    setup: async (page) => {
      await openPage(page, IKSA);
      await page.getByRole('button', { name: 'Зголеми' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
    },
  },
  {
    name: 'share with an edited description',
    setup: async (page) => {
      await openPage(page, IKSA);
      await textbox(
        page,
        'Опис на плаќањето (информација од плаќачот за примачот)',
      ).fill('Друг опис');
      await expect(page.getByLabel('Вклучи го и описот')).toBeVisible();
    },
  },
  {
    name: 'payer remembered',
    setup: async (page) => {
      await openPage(page, '/?preset=e-ukim');
      await page.getByLabel('Запомни ги моите податоци на овој уред').check();
    },
  },
];

for (const theme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${theme})`, () => {
    for (const scene of SCENES) {
      test(scene.name, async ({ page }) => {
        await page.addInitScript((value) => {
          localStorage.setItem('theme', value);
        }, theme);
        await scene.setup(page);
        await expect(page.locator('html')).toHaveAttribute(
          'data-kb-theme',
          theme,
        );

        const results = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();

        expect(
          results.violations.map((violation) => describeViolation(violation)),
        ).toEqual([]);
      });
    }
  });
}

test('no horizontal scroll at 375px', async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 375 });
  await openPage(page, IKSA);
  await page.locator('summary', { hasText: 'Примач' }).click();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

  expect(overflow).toBeLessThanOrEqual(0);
});

test('the preview is an image with a text alternative', async ({ page }) => {
  await openPage(page, IKSA);

  const image = page.getByTestId('preview').getByRole('img');

  await expect(image).toHaveAttribute('aria-label', PREVIEW_LABEL);
});
