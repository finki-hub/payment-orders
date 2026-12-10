import type { KtbFieldId, KtbOrder } from '@/lib/forms/ktb-order';

import {
  formatAmountForForm,
  normalizeAccount,
  normalizePurposeCode,
  stripSeparators,
} from '@/lib/validation';

const SPACES = /\s+/gu;

// The string each field shows on the form, derived from raw input.
export const displayValue = (order: KtbOrder, id: KtbFieldId): string => {
  const raw = order[id];

  switch (id) {
    case 'amount':
      return formatAmountForForm(raw);
    case 'budgetUserAccount':
    case 'collectionAccount':
    case 'executionDate':
    case 'payerTaxId':
    case 'revenueCode':
    case 'submissionDate':
      return stripSeparators(raw);
    case 'description':
    case 'payeeName':
    case 'payerName':
    case 'paymentSystem':
      return raw.replaceAll(SPACES, ' ').trim();
    case 'payeeAccount':
    case 'payerAccount':
      return normalizeAccount(raw);
    case 'programme':
      return raw.trim().toUpperCase();
    case 'purposeCode':
      return normalizePurposeCode(raw);
    default:
      return raw;
  }
};
