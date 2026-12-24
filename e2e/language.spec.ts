import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const PARTICIPATION = /Participation/u;

test.describe('language', () => {
  test('switching to English translates the page but not the order', async ({
    page,
  }) => {
    await openPage(page, '/?preset=participation');
    await expect(
      page
        .getByRole('navigation', { name: 'Други платформи' })
        .getByRole('link'),
    ).toHaveText([
      'Испити',
      'Предмети',
      'Распореди',
      'Снимки',
      'Трудови',
      'Чат',
      'Школка',
    ]);
    await page.getByTestId('language-select').selectOption('en');

    await expect(
      page.getByRole('heading', { exact: true, level: 2, name: 'Payments' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Participation · FINKI Hub / Payments');
    await expect(page.getByLabel('Payer name')).toBeVisible();
    await expect(
      page.getByRole('radio', { name: PARTICIPATION }),
    ).toBeChecked();
    const footer = page.getByRole('contentinfo');
    await expect(
      footer.getByRole('link', { name: 'FINKI Hub' }),
    ).toHaveAttribute('href', 'https://finki-hub.com');
    await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/finki-hub',
    );
    await expect(footer.getByRole('link', { name: 'Discord' })).toHaveAttribute(
      'href',
      'https://discord.gg/finki-studenti-810997107376914444',
    );
    const platforms = footer.getByRole('navigation', {
      name: 'Other platforms',
    });
    await expect(platforms.getByRole('link')).toHaveText([
      'Chat',
      'Courses',
      'Exams',
      'Recordings',
      'Schedules',
      'Shell',
      'Theses',
    ]);
    await expect(
      platforms.getByRole('link', { name: 'Schedules' }),
    ).toHaveAttribute('href', 'https://timetables.finki-hub.com');
    await expect(footer).toContainText('independent student organization');
    const reminder = 'Check the amount and account before you pay.';
    const privacy = 'Everything you enter stays in your browser.';

    await expect(page.getByRole('region', { name: 'Preview' })).toContainText(
      reminder,
    );
    await expect(
      page.getByLabel('Remember my details on this device'),
    ).toHaveAccessibleDescription(privacy);
    await expect(footer).not.toContainText(reminder);
    await expect(footer).not.toContainText(privacy);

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
