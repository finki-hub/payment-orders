// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyText } from '@/lib/clipboard';
import { PAYER_STORAGE_KEY } from '@/lib/constants';
import { emptyOrder } from '@/lib/forms/ktb-order';
import {
  clearStoredPayer,
  pickPayer,
  readStoredPayer,
  writeStoredPayer,
} from '@/lib/payer-storage';
import { applyPageRule, pageRule } from '@/lib/print';
import { filterPurposeCodes } from '@/lib/purpose-codes';
import { readStorage, removeStorage, writeStorage } from '@/lib/safe-storage';

const blocked = () => {
  throw new Error('blocked');
};

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('payer storage', () => {
  const payer = {
    payerAccount: '250120000058984',
    payerName: 'Ана Анева',
    payerTaxId: '0101990450006',
  };

  it('stores only the three personal fields, under the namespaced key', () => {
    const order = {
      ...emptyOrder(),
      ...payer,
      amount: '750',
      description: 'ИКСА',
    };

    writeStoredPayer(pickPayer(order));

    expect(JSON.parse(localStorage.getItem(PAYER_STORAGE_KEY) ?? '{}')).toEqual(
      payer,
    );
    expect(readStoredPayer()).toEqual(payer);
  });

  it('returns nothing when nothing was stored', () => {
    expect(readStoredPayer()).toBeNull();
  });

  it('ignores malformed and unexpected data', () => {
    localStorage.setItem(PAYER_STORAGE_KEY, '{not json');
    expect(readStoredPayer()).toBeNull();

    localStorage.setItem(
      PAYER_STORAGE_KEY,
      JSON.stringify({ evil: 1, payerName: 5, payerTaxId: 'x'.repeat(500) }),
    );
    expect(readStoredPayer()).toEqual({
      payerAccount: '',
      payerName: '',
      payerTaxId: 'x'.repeat(200),
    });
  });

  it('can be deleted', () => {
    writeStoredPayer(payer);
    clearStoredPayer();
    expect(localStorage.getItem(PAYER_STORAGE_KEY)).toBeNull();
  });
});

describe('safe storage', () => {
  it('keeps working when storage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: blocked,
      removeItem: blocked,
      setItem: blocked,
    });

    expect(readStorage('x')).toBeNull();
    expect(writeStorage('x', '1')).toBe(false);
    expect(() => {
      removeStorage('x');
    }).not.toThrow();
    expect(readStoredPayer()).toBeNull();
    vi.unstubAllGlobals();
  });
});

describe('print page rule', () => {
  it('adopts one @page stylesheet and keeps it in sync with the layout', () => {
    // happy-dom does not parse @page, so the text handed to the sheet is checked.
    const replaceSync = vi.spyOn(CSSStyleSheet.prototype, 'replaceSync');

    applyPageRule('single');
    applyPageRule('double');

    expect(document.adoptedStyleSheets).toHaveLength(1);
    expect(replaceSync).toHaveBeenLastCalledWith(
      `@media print { ${pageRule('double')} }`,
    );
    expect(pageRule('single')).toContain('A4 landscape');
    expect(pageRule('double')).toContain('A4 portrait');
  });
});

describe('clipboard', () => {
  it('uses the Clipboard API', async () => {
    const writeText = vi.fn(async () => {});

    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await expect(copyText('MK07100000000063095')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('MK07100000000063095');
    vi.unstubAllGlobals();
  });

  it('reports failure instead of throwing', async () => {
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: () => Promise.reject(new Error('denied')),
      },
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: () => false,
    });

    await expect(copyText('x')).resolves.toBe(false);
    vi.unstubAllGlobals();
  });
});

describe('purpose-code suggestions', () => {
  it('match the start of the code or part of the name', () => {
    expect(filterPurposeCodes('st').map((code) => code.code)).toContain('STDY');
    expect(filterPurposeCodes('студ').map((code) => code.code)).toEqual([
      'STDY',
    ]);
    expect(filterPurposeCodes('tax').length).toBeGreaterThan(1);
    expect(filterPurposeCodes('').length).toBeGreaterThan(40);
    expect(filterPurposeCodes('zzzz')).toEqual([]);
  });
});
