import { describe, expect, it } from 'vitest';

import presetsJson from '@/data/finki-presets.json';
import { paymentsIndex } from '@/lib/payments-index';

describe('payments index', () => {
  it('lists every preset with its page and without the source notes', () => {
    const index = paymentsIndex();

    expect(index.presets).toHaveLength(presetsJson.presets.length);
    expect(index.presets.find((preset) => preset.id === 'iksa')).toMatchObject({
      account: 'ukim',
      amount: '750,00',
      revenueCode: '723012',
      url: 'https://payments.finki-hub.com/iksa/',
    });
    expect(JSON.stringify(index)).not.toContain('"source"');
    expect(index.accounts.finki.number).toBe(
      presetsJson.budgetUserAccounts.finki.number,
    );
  });

  it("gives the master's prices for a semester with their links", () => {
    const prices = paymentsIndex().creditPrices;

    expect(prices.filter((price) => 'url' in price)).toMatchObject([
      {
        amount: '55350,00',
        id: 'masters',
        url: 'https://payments.finki-hub.com/participation/?choice=masters',
      },
      {
        amount: '38438,00',
        id: 'masters-two-year',
        url: 'https://payments.finki-hub.com/participation/?choice=masters-two-year',
      },
    ]);
  });
});
