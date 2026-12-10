import { IBAN_PREFIX } from '@/lib/constants';
import { charCount, chars } from '@/lib/text';

// Pure validation and formatting rules from docs/spec/validation.md.
// Validation only warns: a student can always print what they typed.

const NON_DIGIT_SEPARATORS = /[\s\-./]/gu;
const LEADING_IBAN_PREFIX = /^mk\s*07/iu;
const DIGITS = /^\d+$/u;

// Strips spaces, dashes and a leading MK07 / MK 07 from a payment account.
export const normalizeAccount = (input: string): string =>
  input
    .trim()
    .replace(LEADING_IBAN_PREFIX, '')
    .replaceAll(NON_DIGIT_SEPARATORS, '');

// Strips spaces and dashes from a digits-only field.
export const stripSeparators = (input: string): string =>
  input.trim().replaceAll(NON_DIGIT_SEPARATORS, '');

export const isDigits = (value: string, length: number): boolean =>
  value.length === length && DIGITS.test(value);

const LETTER_A = 'A'.codePointAt(0) ?? 65;

// ISO 7064 mod 97-10 over an IBAN, as used by ISO 13616.
export const ibanMod97 = (iban: string): number => {
  const upper = iban.toUpperCase();
  const rearranged = upper.slice(4) + upper.slice(0, 4);
  let remainder = 0;

  for (const char of rearranged) {
    const code = char.codePointAt(0) ?? 0;
    const value =
      char >= '0' && char <= '9'
        ? String(code - 48)
        : String(code - LETTER_A + 10);

    for (const digit of value) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }

  return remainder;
};

// Full 19-character IBAN for a 15-digit Macedonian account.
export const toIban = (account: string): string =>
  `${IBAN_PREFIX}${normalizeAccount(account)}`;

// True when MK07 + the 15 digits pass the IBAN check.
export const isValidPaymentAccount = (account: string): boolean => {
  const digits = normalizeAccount(account);

  return isDigits(digits, 15) && ibanMod97(toIban(digits)) === 1;
};

// Budget-user accounts are 15 digits with a Treasury structure (10 + 788 + 2)
// that does not pass mod 97, so only the length is checked.
export const isValidBudgetUserAccount = (account: string): boolean =>
  isDigits(stripSeparators(account), 15);

export const isValidCollectionAccount = (account: string): boolean =>
  isDigits(stripSeparators(account), 11);

export const isValidRevenueCode = (code: string): boolean =>
  isDigits(code.trim(), 6);

const PROGRAMME = /^[\dA-Z]{2}$/u;

export const isValidProgramme = (programme: string): boolean =>
  PROGRAMME.test(programme.trim());

const PURPOSE_CODE = /^(?=.*[A-Z])[\dA-Z]{4}$/u;

export const normalizePurposeCode = (code: string): string =>
  code.trim().toUpperCase();

export const isValidPurposeCode = (code: string): boolean =>
  PURPOSE_CODE.test(normalizePurposeCode(code));

const EMBG_WEIGHTS = [7, 6, 5, 4, 3, 2] as const;

// ЕМБГ checksum: 13 digits, the last one a weighted mod-11 check digit.
export const isValidEmbg = (input: string): boolean => {
  const embg = stripSeparators(input);

  if (!isDigits(embg, 13)) {
    return false;
  }

  const d = chars(embg).map(Number);
  let sum = 0;

  for (const [index, weight] of EMBG_WEIGHTS.entries()) {
    sum += weight * ((d[index] ?? 0) + (d[index + 6] ?? 0));
  }

  let check = 11 - (sum % 11);

  if (check > 9) {
    check = 0;
  }

  return d[12] === check;
};

export type AmountResult =
  | { deni: number; ok: true }
  | { ok: false; reason: 'decimals' | 'format' | 'negative' };

const AMOUNT_CHARS = /^[\d\s.,]+$/u;
const DECIMAL_TAIL = /[.,](?<decimals>\d{1,2})$/u;
const THOUSANDS_GROUPS = /^\d{1,3}(?:[\s.,]\d{3})*$/u;
const PLAIN_INTEGER = /^\d+$/u;
const TOO_MANY_DECIMALS = /[.,]\d{4,}$/u;

// Parses a Macedonian or English style amount into deni (1/100 denar).
// A separator followed by one or two final digits is the decimal separator;
// separators followed by exactly three digits are thousands separators.
export const parseAmount = (input: string): AmountResult | null => {
  const value = input.trim();

  if (value.length === 0) {
    return null;
  }

  if (value.startsWith('-')) {
    return { ok: false, reason: 'negative' };
  }

  if (!AMOUNT_CHARS.test(value)) {
    return { ok: false, reason: 'format' };
  }

  if (TOO_MANY_DECIMALS.test(value)) {
    return { ok: false, reason: 'decimals' };
  }

  const tail = DECIMAL_TAIL.exec(value);
  const integerPart = tail ? value.slice(0, tail.index) : value;
  const decimals = tail?.groups?.['decimals'] ?? '';
  const compactInteger = integerPart.replaceAll(/\s/gu, '');

  const integerOk =
    PLAIN_INTEGER.test(compactInteger) ||
    THOUSANDS_GROUPS.test(integerPart) ||
    THOUSANDS_GROUPS.test(compactInteger);

  if (!integerOk) {
    return { ok: false, reason: 'format' };
  }

  const integer = Number(integerPart.replaceAll(/[\s.,]/gu, ''));
  const fraction = Number(decimals.padEnd(2, '0'));
  const deni = integer * 100 + fraction;

  return Number.isSafeInteger(deni)
    ? { deni, ok: true }
    : { ok: false, reason: 'format' };
};

// 75000 → "750,00": decimal comma, two decimals, no grouping.
export const formatDeni = (deni: number): string => {
  const integer = Math.floor(deni / 100);
  const fraction = String(deni % 100).padStart(2, '0');

  return `${String(integer)},${fraction}`;
};

// The amount as printed in the Износ box: "**750,00".
export const formatAmountForForm = (input: string): string => {
  const parsed = parseAmount(input);

  if (parsed === null) {
    return '';
  }

  // Unparseable input is printed as typed (and warned about), never dropped.
  return parsed.ok ? `**${formatDeni(parsed.deni)}` : input.trim();
};

// The amount for people: "750,00" or null when it is empty or invalid.
export const formatAmountPlain = (input: string): null | string => {
  const parsed = parseAmount(input);

  return parsed?.ok ? formatDeni(parsed.deni) : null;
};

export const DESCRIPTION_MAX_LENGTH = 140;

export const descriptionLength = (text: string): number => charCount(text);

export const isDescriptionTooLong = (text: string): boolean =>
  descriptionLength(text) > DESCRIPTION_MAX_LENGTH;

export type DateParts = { day: number; month: number; year: number };

// Today's date on this device.
export const today = (): DateParts => {
  // eslint-disable-next-line unicorn/prefer-temporal -- No Temporal polyfill is bundled and browser support is still uneven.
  const now = new Date();

  return {
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
};

// "09122026" for 9 December 2026.
export const formatFormDate = ({ day, month, year }: DateParts): string =>
  `${String(day).padStart(2, '0')}${String(month).padStart(2, '0')}${String(year)}`;

const daysInMonth = (month: number, year: number): number => {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

    return leap ? 29 : 28;
  }

  return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

// Accepts ДДММГГГГ, also with dots, slashes, dashes or spaces typed in.
export const isValidFormDate = (input: string): boolean => {
  const value = stripSeparators(input);

  if (!isDigits(value, 8)) {
    return false;
  }

  const day = Number(value.slice(0, 2));
  const month = Number(value.slice(2, 4));
  const year = Number(value.slice(4));

  return (
    year >= 2_000 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(month, year)
  );
};
