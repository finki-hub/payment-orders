import type { CreditPrice } from '@/lib/presets';

import { CREDITS_STORAGE_KEY } from '@/lib/constants';
import { readStorage, writeStorage } from '@/lib/safe-storage';

const WHOLE_NUMBER = /^\d{1,3}$/u;

// The last credits and kind of study, kept on the device: students pay
// participation every semester, usually with the same numbers.
export type CreditChoice = { credits: string; quotaId: string };

export const readCreditChoice = (): CreditChoice | null => {
  try {
    const parsed: unknown = JSON.parse(readStorage(CREDITS_STORAGE_KEY) ?? '');

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'credits' in parsed &&
      'quotaId' in parsed &&
      typeof parsed.credits === 'string' &&
      typeof parsed.quotaId === 'string'
    ) {
      return { credits: parsed.credits, quotaId: parsed.quotaId };
    }
  } catch {
    // Nothing stored yet, or not ours.
  }

  return null;
};

export const writeCreditChoice = (choice: CreditChoice): void => {
  writeStorage(CREDITS_STORAGE_KEY, JSON.stringify(choice));
};

// Participation: credits × price per credit, rounded up to a whole denar, or
// null while the credits are not a whole number above zero.
export const participationTotal = (
  credits: string,
  price: CreditPrice | undefined,
): null | number => {
  const trimmed = credits.trim();

  if (price === undefined || !WHOLE_NUMBER.test(trimmed)) return null;

  const count = Number(trimmed);

  return count > 0 ? Math.ceil(count * price.price) : null;
};
