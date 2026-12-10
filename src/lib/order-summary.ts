import { type KtbOrder } from '@/lib/forms/ktb-order';
import { format, t } from '@/lib/i18n';
import { formatAmountPlain } from '@/lib/validation';

const orEmpty = (value: string | undefined) =>
  value === undefined || value.length === 0 ? t.preview.empty : value;

// The text alternative for the drawn form.
export const previewAriaLabel = (
  order: KtbOrder,
  values: Readonly<Record<string, string>>,
): string => {
  const amount = formatAmountPlain(order.amount);
  const payeeAccount = values['payeeAccount'];

  return format(t.preview.ariaLabel, {
    amount: amount === null ? t.preview.empty : `${amount} MKD`,
    budget: orEmpty(values['budgetUserAccount']),
    description: orEmpty(values['description']),
    payee: orEmpty(values['payeeName']),
    payeeAccount: payeeAccount ? `MK07${payeeAccount}` : t.preview.empty,
    payer: orEmpty(values['payerName']),
    programme: orEmpty(values['programme']),
    revenueCode: orEmpty(values['revenueCode']),
  });
};
