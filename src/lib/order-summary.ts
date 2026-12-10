import { type KtbOrder } from '@/lib/forms/ktb-order';
import { format, t } from '@/lib/i18n';
import { budgetUserFor, ownerShortLabel, type Preset } from '@/lib/presets';
import { formatAmountPlain } from '@/lib/validation';

export type PrintHeadingText = { subtitle: string; title: string };

// The heading printed above the form: what the payment is for.
export const printHeadingText = (
  order: KtbOrder,
  preset: Preset | undefined,
): PrintHeadingText => {
  const ownerKey = budgetUserFor(order.budgetUserAccount);
  const amount = formatAmountPlain(order.amount);

  return {
    subtitle: format(t.print.headingSubtitle, {
      amount:
        amount === null
          ? t.print.headingAmountUnknown
          : `${amount} ${t.presets.currency}`,
      owner:
        ownerKey === null
          ? t.print.headingOwnerUnknown
          : ownerShortLabel(ownerKey),
    }),
    title: format(t.print.heading, {
      title: preset?.title ?? t.print.headingBlankTitle,
    }),
  };
};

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
