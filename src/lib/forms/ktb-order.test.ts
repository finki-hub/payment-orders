import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { displayValue } from '@/lib/forms/ktb-display';
import { ktbLayout } from '@/lib/forms/ktb-layout';
import {
  blankOrder,
  emptyOrder,
  type KtbOrder,
  presetToOrder,
  withPresetValues,
} from '@/lib/forms/ktb-order';
import { validateKtbOrder } from '@/lib/forms/ktb-warnings';
import { buildRenderModel } from '@/lib/forms/render-model';
import { approximateMeasure } from '@/lib/measure';
import { findPreset, presets } from '@/lib/presets';

type ReferenceOrder = {
  amount: string;
  budget_account: string;
  label: string;
  opis: string;
  payee_account: string;
  payee_name: string;
  prihodna_sifra: string;
  programa: string;
  sifra: string;
  uplatna_smetka: string;
};

const reference = JSON.parse(
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- Tests read fixed files from this repository.
  readFileSync(
    new URL('../../../docs/spec/reference/orders.json', import.meta.url),
    'utf8',
  ),
) as ReferenceOrder[];

// The reference PDF's pages, matched to preset ids.
const REFERENCE_PRESETS: Record<string, string> = {
  'e-enrollment': 'Електронско запишување и заверување',
  'e-ukim': 'Е-УКИМ',
  iksa: 'ИКСА',
  participation: 'Партиципација',
  'program-specifics': 'Специфики на студиска програма',
};

const values = (input: KtbOrder) =>
  Object.fromEntries(
    (Object.keys(input) as Array<keyof KtbOrder>).map((id) => [
      id,
      displayValue(input, id),
    ]),
  );

describe('preset → order', () => {
  it.each(Object.entries(REFERENCE_PRESETS))(
    '%s matches the reference PDF',
    (id, label) => {
      const preset = findPreset(id);
      const expected = reference.find((page) => page.label === label);

      expect(preset).toBeDefined();
      expect(expected).toBeDefined();
      if (!preset || !expected) return;

      const order = presetToOrder(preset);

      expect(order.payeeName).toBe(expected.payee_name);
      expect(order.payeeAccount).toBe(expected.payee_account);
      expect(order.budgetUserAccount).toBe(expected.budget_account);
      expect(order.revenueCode).toBe(expected.prihodna_sifra);
      expect(order.programme).toBe(expected.programa);
      expect(order.purposeCode).toBe(expected.sifra);
      expect(order.description).toBe(expected.opis);
      expect(order.amount).toBe(expected.amount);
      expect(order.collectionAccount).toBe(expected.uplatna_smetka);
      expect(displayValue(order, 'amount')).toBe(
        expected.amount ? `**${expected.amount}` : '',
      );
    },
  );

  const budgetPresets = presets.filter(
    (preset) => preset.account !== 'municipality',
  );

  it.each(budgetPresets.map((preset) => [preset.id, preset] as const))(
    '%s maps every field',
    (_id, preset) => {
      const order = presetToOrder(preset);

      expect(order.payeeName).toBe('Трезор на Министерството за финансии');
      expect(order.payeeAccount).toBe('100000000063095');
      expect(order.budgetUserAccount).toBe(
        preset.account === 'ukim' ? '160010368978818' : '160016170078813',
      );
      expect(order.revenueCode).toBe(preset.revenueCode);
      expect(order.amount).toBe(preset.amount ?? '');
      expect(order.description).toBe(preset.description ?? '');
      expect(order.payerName).toBe('');
      expect(order.payerTaxId).toBe('');
      expect(order.payerAccount).toBe('');
      expect(order.submissionDate).toBe('');
      // A preset order has no warnings: only the student's own input can add one.
      expect(validateKtbOrder(order)).toEqual([]);
    },
  );

  it('blank КТБ has only the Treasury payee', () => {
    expect(blankOrder()).toEqual({
      ...emptyOrder(),
      payeeAccount: '100000000063095',
      payeeName: 'Трезор на Министерството за финансии',
    });
  });

  it('switching presets keeps the payer fields', () => {
    const iksa = findPreset('iksa');
    const eukim = findPreset('e-ukim');

    if (!iksa || !eukim) throw new Error('missing preset');

    const current = {
      ...presetToOrder(iksa),
      amount: '1',
      payerName: 'Ана Анева',
      payerTaxId: '0101990450006',
    };
    const next = withPresetValues(current, presetToOrder(eukim));

    expect(next.payerName).toBe('Ана Анева');
    expect(next.payerTaxId).toBe('0101990450006');
    expect(next.amount).toBe('350,00');
    expect(next.revenueCode).toBe('723019');
  });
});

describe('render model', () => {
  const iksa = findPreset('iksa');

  if (!iksa) throw new Error('missing preset');

  const order = presetToOrder(iksa);
  const model = buildRenderModel(ktbLayout, {
    measure: approximateMeasure,
    placeholders: true,
    values: values(order),
  });
  const textOf = (fieldId: string) =>
    model.runs
      .filter((run) => run.fieldId === fieldId)
      .map((run) => run.text)
      .join('');

  it('draws the reference values', () => {
    expect(textOf('payeeAccount')).toBe('MK07100000000063095');
    expect(textOf('payerAccount')).toBe('MK07');
    expect(textOf('amount')).toBe('MKD**750,00');
    expect(textOf('budgetUserAccount')).toBe('1 6 0 0 1 0 3 6 8 9 7 8 8 1 8');
    expect(textOf('revenueCode')).toBe('723012');
    expect(textOf('programme')).toBe('41');
    expect(textOf('purposeCode')).toBe('STDY');
    expect(textOf('description')).toBe('Одлука на УКИМ за ИКСА, ФИНКИ');
    expect(textOf('payeeName')).toBe('Трезор на Министерството за финансии');
    expect(model.overflow.size).toBe(0);
  });

  it('centres each cell character in its cell', () => {
    const cells = model.runs.filter((run) => run.fieldId === 'revenueCode');

    expect(cells).toHaveLength(6);
    expect(cells[0]?.anchor).toBe('middle');
    expect(cells[0]?.x).toBeCloseTo(643 + (815 - 643) / 12);
  });

  it('right-aligns the amount', () => {
    const amount = model.runs.find(
      (run) => run.fieldId === 'amount' && run.text.startsWith('**'),
    );

    expect(amount?.anchor).toBe('end');
    expect(amount?.x).toBe(1_217 - 12);
  });

  it('shows placeholders only when asked', () => {
    expect(
      model.runs.filter((run) => run.placeholder).map((run) => run.text),
    ).toEqual(['Име и презиме', 'ЕМБГ']);

    const printed = buildRenderModel(ktbLayout, {
      measure: approximateMeasure,
      placeholders: false,
      values: values(order),
    });

    expect(printed.runs.some((run) => run.placeholder)).toBe(false);
  });

  it('reports an overflowing description', () => {
    const long = { ...order, description: 'Ш'.repeat(200) };
    const overflowing = buildRenderModel(ktbLayout, {
      measure: approximateMeasure,
      placeholders: false,
      values: values(long),
    });

    expect(overflowing.overflow.has('description')).toBe(true);
    expect(
      validateKtbOrder(long, overflowing.overflow).map(
        (warning) => warning.field,
      ),
    ).toContain('description');
  });
});

describe('warnings', () => {
  it('flags invalid payer input but never personal values in messages', () => {
    const order = {
      ...blankOrder(),
      budgetUserAccount: '160016170078813',
      payerAccount: '300000000211222',
      payerTaxId: '0101990450007',
      revenueCode: '723012',
    };
    const warnings = validateKtbOrder(order);

    expect(warnings.map((warning) => warning.field)).toEqual([
      'payerAccount',
      'payerTaxId',
    ]);
    for (const warning of warnings) {
      expect(warning.message).not.toContain('0101990450007');
      expect(warning.message).not.toContain('300000000211222');
    }
  });

  it('warns about missing payee details on a blank form', () => {
    expect(
      validateKtbOrder(blankOrder()).map((warning) => warning.field),
    ).toEqual(['budgetUserAccount', 'revenueCode']);
  });

  it('sends the administrative fee to the municipality', () => {
    const preset = findPreset('administrative-fee');

    expect(preset).toBeDefined();
    if (!preset) return;
    const order = presetToOrder(preset);

    expect(order).toMatchObject({
      amount: '50,00',
      budgetUserAccount: '',
      collectionAccount: '',
      programme: '00',
      purposeCode: '',
      revenueCode: '722313',
    });
    expect(validateKtbOrder(order).map((warning) => warning.field)).toEqual([
      'collectionAccount',
    ]);
    expect(
      validateKtbOrder({ ...order, collectionAccount: '84018203161' }),
    ).toEqual([]);
  });

  it('warns above 140 characters', () => {
    const order = { ...blankOrder(), description: 'а'.repeat(141) };

    expect(
      validateKtbOrder(order).some(
        (warning) => warning.field === 'description',
      ),
    ).toBe(true);
  });
});
