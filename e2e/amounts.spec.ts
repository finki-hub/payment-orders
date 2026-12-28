import { expect } from '@playwright/test';

import {
  amountInput,
  chooseRadio,
  fieldText,
  openPage,
  test,
} from './fixtures';

const CREDITS = 'Број на кредити';
const QUOTA = 'Студирате во';
const MUNICIPALITY = 'Општина каде што живеете';

test.describe('amounts', () => {
  test('participation is calculated from the credits', async ({ page }) => {
    await openPage(page, '/?preset=participation');
    const calculator = page.getByTestId('credit-calculator');

    await calculator.getByLabel(CREDITS).fill('30');
    await expect(amountInput(page)).toHaveValue('6150,00');
    expect(await fieldText(page, 'amount')).toBe('MKD**6150,00');

    await calculator.getByLabel(QUOTA).selectOption({
      label: 'Кофинансирање',
    });
    await expect(amountInput(page)).toHaveValue('12300,00');
    await calculator.getByLabel(QUOTA).selectOption({
      label: 'Стручни студии за програмирање',
    });
    await expect(amountInput(page)).toHaveValue('18450,00');
    await expect(calculator).toContainText('30 × 615 ден. = 18.450,00 ден.');
    await calculator.getByLabel(QUOTA).selectOption({
      label: 'Двогодишни магистерски студии',
    });
    await expect(amountInput(page)).toHaveValue('38438,00');
    await expect(calculator).toContainText(
      '30 × 1.281,25 ден. ≈ 38.438,00 ден.',
    );
    await calculator.getByLabel(QUOTA).selectOption({
      label: 'Стручни студии за програмирање',
    });

    await calculator.getByLabel('Плаќање').selectOption({ label: '3 рати' });
    await expect(amountInput(page)).toHaveValue('6150,00');
    await expect(calculator).toContainText('Една од 3 еднакви рати');

    // Other presets have no calculator.
    await chooseRadio(page, 'ИКСА');
    await expect(calculator).toHaveCount(0);
  });

  test('the calculator remembers the credits and kind of study', async ({
    page,
  }) => {
    await openPage(page, '/?preset=participation');
    const calculator = page.getByTestId('credit-calculator');

    await calculator.getByLabel(CREDITS).fill('24');
    await calculator.getByLabel(QUOTA).selectOption({
      label: 'Кофинансирање',
    });
    await chooseRadio(page, 'ИКСА');
    await chooseRadio(page, 'Партиципација');

    await expect(calculator.getByLabel(CREDITS)).toHaveValue('24');
    await expect(calculator.getByLabel(QUOTA)).toHaveValue('cofinanced');
    await expect(amountInput(page)).toHaveValue('9840,00');
  });

  test('the semester planner adds up the semester', async ({ page }) => {
    await openPage(page);
    const planner = page.getByTestId('semester-planner');

    await planner.getByText('Зимски').click();
    await planner.getByLabel(CREDITS).fill('30');
    await expect(page.getByTestId('semester-total')).toHaveText(
      'Вкупно за семестарот: 8.350 ден.',
    );
    await expect(page.locator('#preset-participation-amount')).toHaveText(
      '6.150 ден.',
    );

    await planner.getByText('Летен').click();
    await expect(page.getByTestId('semester-total')).toHaveText(
      'Вкупно за семестарот: 7.600 ден.',
    );
    await expect(page.locator('#preset-iksa-amount')).toHaveText(
      'само во зимски семестар',
    );

    // The planner and the calculator share the credits.
    await chooseRadio(page, 'Партиципација');
    await expect(amountInput(page)).toHaveValue('6150,00');
    await planner.getByLabel(CREDITS).fill('36');
    await expect(amountInput(page)).toHaveValue('7380,00');
  });

  test.describe('in simple mode', () => {
    test.use({ advanced: false });

    test('a count and a variant fill the amount and description', async ({
      page,
    }) => {
      await openPage(page, '/program-change/');
      await page.getByRole('button', { name: 'Еден повеќе' }).click();
      await page.getByRole('button', { name: 'Еден повеќе' }).click();
      await expect(amountInput(page)).toHaveValue('2400,00');

      await page.getByLabel('Уплата за').selectOption({
        label: 'Од понова акредитација',
      });
      await expect(amountInput(page)).toHaveValue('3400,00');
      expect(await fieldText(page, 'description', ' ')).toBe(
        'Промена на студиска програма од понова акредитација',
      );
    });
  });

  test('a link opens a payment with its variant chosen', async ({ page }) => {
    await openPage(page, '/other-finki/?choice=withdrawal');
    const variant = page.getByLabel('Уплата за');

    await expect(variant).toHaveValue('withdrawal');
    await expect(amountInput(page)).toHaveValue('3000,00');
    expect(await fieldText(page, 'description')).toBe('Испишување');

    // The address follows the variant, so a reload keeps it.
    await variant.selectOption('thesis-topic');
    await expect(page).toHaveURL('/other-finki/?choice=thesis-topic');
    await page.reload();
    await expect(variant).toHaveValue('thesis-topic');
    await expect(amountInput(page)).toHaveValue('1000,00');

    // Leaving the payment and coming back starts from its defaults.
    await chooseRadio(page, 'ИКСА');
    await chooseRadio(page, 'Друга уплата кон ФИНКИ');
    await expect(variant).toHaveValue('custom');
    await expect(amountInput(page)).toHaveValue('');

    await openPage(page, '/other-finki/?choice=unknown');
    await expect(variant).toHaveValue('custom');
    await expect(amountInput(page)).toHaveValue('');
  });

  test("a link opens participation with a master's price", async ({ page }) => {
    await openPage(page, '/participation/?choice=masters-two-year');
    const calculator = page.getByTestId('credit-calculator');

    await expect(calculator.getByLabel(QUOTA)).toHaveValue('masters-two-year');
    await expect(calculator.getByLabel(CREDITS)).toHaveValue('30');
    await expect(amountInput(page)).toHaveValue('38438,00');

    // A change leaves the link behind, so a reload keeps the change.
    await calculator.getByLabel(QUOTA).selectOption('masters');
    await expect(amountInput(page)).toHaveValue('55350,00');
    await expect(page).toHaveURL('/participation/');
    await page.reload();
    await expect(calculator.getByLabel(QUOTA)).toHaveValue('masters');
    await expect(amountInput(page)).toHaveValue('55350,00');

    // The other kinds of study depend on the credits, named or saved.
    await openPage(page, '/participation/?choice=cofinanced&credits=24');
    await expect(calculator.getByLabel(QUOTA)).toHaveValue('cofinanced');
    await expect(amountInput(page)).toHaveValue('9840,00');
    await calculator.getByLabel(CREDITS).fill('30');
    await expect(page).toHaveURL('/participation/');
    await openPage(page, '/participation/?choice=state');
    await expect(calculator.getByLabel(QUOTA)).toHaveValue('state');
    await expect(amountInput(page)).toHaveValue('6150,00');
    await openPage(page, '/participation/?choice=ssp&credits=0');
    await expect(amountInput(page)).toHaveValue('18450,00');
    await openPage(page, '/participation/?choice=unknown&credits=10');
    await expect(calculator.getByLabel(QUOTA)).toHaveValue('cofinanced');
    await expect(calculator.getByLabel(CREDITS)).toHaveValue('30');
  });

  test('the administrative fee goes to the chosen municipality', async ({
    page,
  }) => {
    await openPage(page, '/administrative-fee/');
    const picker = page.getByTestId('municipality-picker');

    await expect(amountInput(page)).toHaveValue('50,00');
    await picker.getByLabel(MUNICIPALITY).selectOption({ label: 'Центар' });
    expect(await fieldText(page, 'collectionAccount')).toBe('84018203161');
    expect(await fieldText(page, 'revenueCode')).toBe('722313');
    expect(await fieldText(page, 'programme')).toBe('00');
    await expect(picker).toContainText('840-182-03161');

    await page.reload();
    await expect(picker.getByLabel(MUNICIPALITY)).toHaveValue('182');
    expect(await fieldText(page, 'collectionAccount')).toBe('84018203161');
  });
});
