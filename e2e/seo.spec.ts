import { expect } from '@playwright/test';

import { openPage, test } from './fixtures';

const IKSA = /ИКСА/u;
const E_UKIM = /Е-УКИМ/u;

const canonical = (page: Parameters<typeof openPage>[0]) =>
  page.locator('link[rel="canonical"]');

test.describe('preset pages', () => {
  test('a preset page opens that preset with its own metadata', async ({
    page,
  }) => {
    await openPage(page, '/iksa/');

    await expect(page.getByRole('radio', { name: IKSA })).toBeChecked();
    await expect(page).toHaveTitle('ИКСА · ФИНКИ Хаб / Уплатници');
    await expect(canonical(page)).toHaveAttribute(
      'href',
      'https://payments.finki-hub.com/iksa/',
    );
  });

  test('the built page carries the metadata before any script runs', async ({
    request,
  }) => {
    const response = await request.get('/participation/');
    const html = await response.text();

    expect(html).toContain(
      '<title>Партиципација · ФИНКИ Хаб / Уплатници</title>',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://payments.finki-hub.com/participation/"',
    );
  });

  test('a share link still wins over the page', async ({ page }) => {
    await openPage(page, '/iksa/?preset=e-ukim');

    await expect(page.getByRole('radio', { name: E_UKIM })).toBeChecked();
  });

  test('the sitemap lists every preset page', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    const sitemap = await response.text();

    expect(sitemap).toContain('https://payments.finki-hub.com/');
    expect(sitemap).toContain('https://payments.finki-hub.com/participation/');
  });
});
