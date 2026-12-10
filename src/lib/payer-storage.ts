import { PAYER_STORAGE_KEY } from '@/lib/constants';
import {
  type KtbOrder,
  PERSONAL_FIELDS,
  type PersonalFieldId,
} from '@/lib/forms/ktb-order';
import { readStorage, removeStorage, writeStorage } from '@/lib/safe-storage';

// The payer's own details are stored only after an explicit opt-in, and only
// on this device.

export type PayerDetails = Record<PersonalFieldId, string>;

const MAX_LENGTH = 200;

export const pickPayer = (order: KtbOrder): PayerDetails => ({
  payerAccount: order.payerAccount,
  payerName: order.payerName,
  payerTaxId: order.payerTaxId,
});

export const readStoredPayer = (): null | PayerDetails => {
  const raw = readStorage(PAYER_STORAGE_KEY);

  if (raw === null) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    const details = {} as PayerDetails;

    for (const field of PERSONAL_FIELDS) {
      const value = record[field];

      details[field] =
        typeof value === 'string' ? value.slice(0, MAX_LENGTH) : '';
    }

    return details;
  } catch {
    return null;
  }
};

export const writeStoredPayer = (details: PayerDetails): boolean =>
  writeStorage(PAYER_STORAGE_KEY, JSON.stringify(details));

export const clearStoredPayer = (): void => {
  removeStorage(PAYER_STORAGE_KEY);
};
