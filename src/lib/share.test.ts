import { describe, expect, it } from 'vitest';

import { presetToOrder } from '@/lib/forms/ktb-order';
import { findPreset } from '@/lib/presets';
import {
  buildShareUrl,
  changedShareFields,
  decodeShareParams,
  encodeShareParams,
  orderFromSearch,
} from '@/lib/share';

const iksa = findPreset('iksa');

if (!iksa) throw new Error('missing preset');

const personal = {
  payerAccount: '250120000058984',
  payerName: 'Ана Анева',
  payerTaxId: '0101990450006',
};

describe('share links', () => {
  it('encodes only the preset when nothing was edited', () => {
    const params = encodeShareParams('iksa', {
      ...presetToOrder(iksa),
      ...personal,
    });

    expect(params.toString()).toBe('preset=iksa');
  });

  it('encodes edited non-personal fields and never personal ones', () => {
    const order = {
      ...presetToOrder(iksa),
      ...personal,
      amount: '800',
      description: 'Друго',
    };
    const url = buildShareUrl(
      'https://payments.finki-hub.com/',
      { order, presetId: 'iksa' },
      { includeDescription: true },
    );

    expect(url).toContain('preset=iksa');
    expect(url).toContain('amount=800');
    for (const value of Object.values(personal)) {
      expect(url).not.toContain(encodeURIComponent(value));
      expect(decodeURIComponent(url)).not.toContain(value);
    }
    expect(url).not.toContain('payer');
  });

  it('names the chosen variant', () => {
    const url = buildShareUrl('https://payments.finki-hub.com/index/', {
      choiceId: 'duplicate',
      order: presetToOrder(iksa),
      presetId: 'iksa',
    });

    expect(url).toContain('choice=duplicate');
  });

  it('round-trips', () => {
    const order = { ...presetToOrder(iksa), amount: '800', purposeCode: '' };
    const decoded = orderFromSearch(
      `?${encodeShareParams('iksa', order, { includeDescription: true }).toString()}`,
    );

    expect(decoded.presetId).toBe('iksa');
    expect(decoded.order).toEqual(order);
  });

  it('ignores personal fields and unknown keys in a crafted link', () => {
    const decoded = decodeShareParams(
      '?preset=iksa&payerName=X&payerTaxId=0101990450006&payerAccount=1&evil=1',
    );

    expect(decoded.overrides).toEqual({});
    expect(orderFromSearch('?preset=iksa&payerName=X').order.payerName).toBe(
      '',
    );
  });

  it('falls back to the blank form for unknown presets', () => {
    expect(decodeShareParams('?preset=nope').presetId).toBeNull();
    expect(
      encodeShareParams('nope', orderFromSearch('').order).get('preset'),
    ).toBe('blank');
  });

  it('caps long values', () => {
    expect(
      decodeShareParams(`?description=${'a'.repeat(1_000)}`).overrides
        .description,
    ).toHaveLength(200);
  });

  it('leaves an edited description out unless asked', () => {
    const order = {
      ...presetToOrder(iksa),
      amount: '800',
      description: 'Уплата за Ана Анева, индекс 201234',
    };

    expect(changedShareFields('iksa', order)).toEqual([
      'amount',
      'description',
    ]);
    expect(encodeShareParams('iksa', order).has('description')).toBe(false);
    expect(encodeShareParams('iksa', order).get('amount')).toBe('800');
    expect(
      encodeShareParams('iksa', order, { includeDescription: true }).get(
        'description',
      ),
    ).toBe(order.description);
  });
});
