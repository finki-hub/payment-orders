import { describe, expect, it } from 'vitest';

import {
  formatAmountForForm,
  formatAmountPlain,
  formatFormDate,
  ibanMod97,
  isDescriptionTooLong,
  isValidBudgetUserAccount,
  isValidCollectionAccount,
  isValidEmbg,
  isValidFormDate,
  isValidPaymentAccount,
  isValidProgramme,
  isValidPurposeCode,
  isValidRevenueCode,
  normalizeAccount,
  parseAmount,
  toIban,
} from '@/lib/validation';

describe('payment accounts (MK07 + 15 digits, mod 97)', () => {
  it.each([
    ['100000000063095', true],
    ['250120000058984', true],
    ['100000000063096', false],
    ['300000000211222', false],
  ])('%s → %s', (account, expected) => {
    expect(isValidPaymentAccount(account)).toBe(expected);
  });

  it('builds the Treasury IBAN', () => {
    expect(toIban('100000000063095')).toBe('MK07100000000063095');
    expect(ibanMod97('MK07100000000063095')).toBe(1);
  });

  it.each([
    'MK07 100000000063095',
    'MK 07 100 0000000630 95',
    'mk07100000000063095',
    '100-0000000630-95',
    ' 100 000 000 063 095 ',
  ])('normalizes %j', (input) => {
    expect(normalizeAccount(input)).toBe('100000000063095');
    expect(isValidPaymentAccount(input)).toBe(true);
  });

  it('rejects the wrong length', () => {
    expect(isValidPaymentAccount('10000000006309')).toBe(false);
    expect(isValidPaymentAccount('')).toBe(false);
  });
});

describe('budget-user account (15 digits, no mod 97)', () => {
  it.each([
    '160016170078813',
    '160010368978818',
    '1600161700 788 13',
    '1600103689-788-18',
  ])('accepts %j', (account) => {
    expect(isValidBudgetUserAccount(account)).toBe(true);
  });

  it('would fail the IBAN check, which is why it is not applied', () => {
    expect(isValidPaymentAccount('160016170078813')).toBe(false);
    expect(isValidPaymentAccount('160010368978818')).toBe(false);
  });

  it('rejects other lengths and letters', () => {
    expect(isValidBudgetUserAccount('16001617007881')).toBe(false);
    expect(isValidBudgetUserAccount('16001617007881A')).toBe(false);
  });
});

describe('collection account, revenue code, programme, purpose code', () => {
  it('collection account is 11 digits', () => {
    expect(isValidCollectionAccount('84013370363')).toBe(true);
    expect(isValidCollectionAccount('840 133 70363')).toBe(true);
    expect(isValidCollectionAccount('8401337036')).toBe(false);
  });

  it('revenue code is 6 digits', () => {
    expect(isValidRevenueCode('723012')).toBe(true);
    expect(isValidRevenueCode('72301')).toBe(false);
    expect(isValidRevenueCode('72301A')).toBe(false);
  });

  it('programme is 2 characters [0-9A-Z]', () => {
    expect(isValidProgramme('41')).toBe(true);
    expect(isValidProgramme('4A')).toBe(true);
    expect(isValidProgramme('4')).toBe(false);
    expect(isValidProgramme('4a')).toBe(false);
  });

  it.each([
    ['STDY', true],
    ['stdy', true],
    ['AB12', true],
    ['1234', false],
    ['STD', false],
    ['STDY1', false],
    ['СТДУ', false],
  ])('purpose code %s → %s', (code, expected) => {
    expect(isValidPurposeCode(code)).toBe(expected);
  });
});

describe('ЕМБГ checksum', () => {
  it.each([
    ['0101990450006', true],
    ['1503005451235', true],
    ['3112999412347', true],
    ['0101990450007', false],
    ['010199045000', false],
  ])('%s → %s', (embg, expected) => {
    expect(isValidEmbg(embg)).toBe(expected);
  });
});

describe('amount', () => {
  it.each([
    ['750', 75_000],
    ['750,00', 75_000],
    ['750.00', 75_000],
    ['1.000,00', 100_000],
    ['1 000,00', 100_000],
    ['1.000', 100_000],
    ['1000.5', 100_050],
    ['1,000.50', 100_050],
    ['0,5', 50],
  ])('parses %j', (input, deni) => {
    expect(parseAmount(input)).toEqual({ deni, ok: true });
  });

  it('is empty for empty input', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount(' '.repeat(3))).toBeNull();
    expect(formatAmountForForm('')).toBe('');
  });

  it('rejects negatives, extra decimals and text', () => {
    expect(parseAmount('-750')).toEqual({ ok: false, reason: 'negative' });
    expect(parseAmount('750,0001')).toEqual({ ok: false, reason: 'decimals' });
    expect(parseAmount('седумсто')).toEqual({ ok: false, reason: 'format' });
    expect(parseAmount('1.00.0')).toEqual({ ok: false, reason: 'format' });
  });

  it.each([
    ['750', '**750,00'],
    ['1000.5', '**1000,50'],
    ['1.000,00', '**1000,00'],
    ['350,00', '**350,00'],
  ])('prints %j as %j', (input, printed) => {
    expect(formatAmountForForm(input)).toBe(printed);
  });

  it('prints invalid input as typed, so nothing is dropped', () => {
    expect(formatAmountForForm(' abc ')).toBe('abc');
    expect(formatAmountPlain('abc')).toBeNull();
    expect(formatAmountPlain('1.000')).toBe('1000,00');
  });
});

describe('description', () => {
  it('allows exactly 140 characters', () => {
    expect(isDescriptionTooLong('а'.repeat(140))).toBe(false);
    expect(isDescriptionTooLong('а'.repeat(141))).toBe(true);
  });
});

describe('dates', () => {
  it('formats ДДММГГГГ', () => {
    expect(formatFormDate({ day: 9, month: 12, year: 2_026 })).toBe('09122026');
  });

  it.each([
    ['09122026', true],
    ['09.12.2026', true],
    ['31022026', false],
    ['29022028', true],
    ['29022026', false],
    ['31042026', false],
    ['2026-12-09', false],
    ['0912202', false],
  ])('%s → %s', (input, expected) => {
    expect(isValidFormDate(input)).toBe(expected);
  });
});
