import { describe, expect, it } from 'vitest';

import { participationTotal } from '@/lib/credits';

const STATE = { id: 'state', label: 'Државна квота', price: 205 };
const SSP = { id: 'ssp', label: 'Стручни студии за програмирање', price: 615 };

describe('participationTotal', () => {
  it('multiplies credits by the price per credit', () => {
    expect(participationTotal('30', STATE)).toBe(6_150);
    expect(participationTotal(' 36 ', SSP)).toBe(22_140);
  });

  it('is null for anything but a whole number above zero', () => {
    for (const credits of ['', '0', '-6', '6,5', 'abc', '1000']) {
      expect(participationTotal(credits, STATE)).toBeNull();
    }

    expect(participationTotal('30', undefined)).toBeNull();
  });
});
