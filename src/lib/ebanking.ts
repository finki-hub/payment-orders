import type { KtbOrder } from '@/lib/forms/ktb-order';

import { displayValue } from '@/lib/forms/ktb-display';
import { t } from '@/lib/i18n';
import { formatAmountPlain, normalizeAccount, toIban } from '@/lib/validation';

export type EbankingFieldId =
  | 'amount'
  | 'budgetUserAccount'
  | 'collectionAccount'
  | 'description'
  | 'payeeAccount'
  | 'payeeName'
  | 'programme'
  | 'purposeCode'
  | 'revenueCode';

export type EbankingValue = {
  id: EbankingFieldId;
  label: string;
  value: string;
};

// What e-banking asks for, in the order the banks' screens use.
export const ebankingValues = (order: KtbOrder): EbankingValue[] => {
  const labels = t.ebanking.fields;
  const payeeDigits = normalizeAccount(order.payeeAccount);
  const values: EbankingValue[] = [
    {
      id: 'payeeName',
      label: labels.payeeName,
      value: displayValue(order, 'payeeName'),
    },
    {
      id: 'payeeAccount',
      label: labels.payeeAccount,
      value: payeeDigits ? toIban(payeeDigits) : '',
    },
    {
      id: 'budgetUserAccount',
      label: labels.budgetUserAccount,
      value: displayValue(order, 'budgetUserAccount'),
    },
    {
      id: 'revenueCode',
      label: labels.revenueCode,
      value: displayValue(order, 'revenueCode'),
    },
    {
      id: 'programme',
      label: labels.programme,
      value: displayValue(order, 'programme'),
    },
    {
      id: 'amount',
      label: labels.amount,
      value: formatAmountPlain(order.amount) ?? order.amount.trim(),
    },
    {
      id: 'description',
      label: labels.description,
      value: displayValue(order, 'description'),
    },
    {
      id: 'purposeCode',
      label: labels.purposeCode,
      value: displayValue(order, 'purposeCode'),
    },
  ];

  const collection = displayValue(order, 'collectionAccount');

  if (collection.length > 0) {
    values.splice(2, 0, {
      id: 'collectionAccount',
      label: labels.collectionAccount,
      value: collection,
    });
  }

  // Public revenues go to the collection account alone: no empty row.
  return collection.length > 0 &&
    displayValue(order, 'budgetUserAccount') === ''
    ? values.filter((value) => value.id !== 'budgetUserAccount')
    : values;
};
