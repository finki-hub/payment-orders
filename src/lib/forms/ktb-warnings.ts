import { type KtbFieldId, type KtbOrder } from '@/lib/forms/ktb-order';
import { format, t } from '@/lib/i18n';
import { presets } from '@/lib/presets';
import {
  DESCRIPTION_MAX_LENGTH,
  descriptionLength,
  isDescriptionTooLong,
  isDigits,
  isValidBudgetUserAccount,
  isValidCollectionAccount,
  isValidEmbg,
  isValidFormDate,
  isValidPaymentAccount,
  isValidProgramme,
  isValidPurposeCode,
  isValidRevenueCode,
  parseAmount,
  stripSeparators,
} from '@/lib/validation';

export type FieldWarning = { field: KtbFieldId; message: string };

type Check = (order: KtbOrder, overflow: ReadonlySet<string>) => FieldWarning[];

const filled = (value: string) => value.trim().length > 0;

const warning = (field: KtbFieldId, message: string): FieldWarning[] => [
  { field, message },
];

// A field that may be empty, but must be valid when filled in.
const optional =
  (
    field: KtbFieldId,
    isValid: (value: string) => boolean,
    message: string,
  ): Check =>
  (order) =>
    filled(order[field]) && !isValid(order[field])
      ? warning(field, message)
      : [];

// A field the bank needs: warn when it is empty or invalid.
const required =
  (
    field: KtbFieldId,
    isValid: (value: string) => boolean,
    messages: { empty: string; invalid: string },
  ): Check =>
  (order) => {
    if (!filled(order[field])) return warning(field, messages.empty);

    return isValid(order[field]) ? [] : warning(field, messages.invalid);
  };

const overflowing =
  (field: KtbFieldId, message: string): Check =>
  (_order, overflow) =>
    overflow.has(field) ? warning(field, message) : [];

// Public revenues (such as the administrative fee) go to a collection
// account and need no budget-user account; everything else needs one.
const PUBLIC_REVENUE_CODES = new Set(
  presets
    .filter((preset) => preset.account === 'municipality')
    .map((preset) => preset.revenueCode),
);

const checkDestination: Check = (order, overflow) => {
  const collection = optional(
    'collectionAccount',
    isValidCollectionAccount,
    t.validation.collectionAccount,
  )(order, overflow);

  if (PUBLIC_REVENUE_CODES.has(order.revenueCode.trim())) {
    if (!filled(order.collectionAccount))
      return warning('collectionAccount', t.validation.collectionAccountEmpty);

    return [
      ...collection,
      ...optional(
        'budgetUserAccount',
        isValidBudgetUserAccount,
        t.validation.budgetUserAccount,
      )(order, overflow),
    ];
  }

  return [
    ...collection,
    ...required('budgetUserAccount', isValidBudgetUserAccount, {
      empty: t.validation.budgetUserAccountEmpty,
      invalid: t.validation.budgetUserAccount,
    })(order, overflow),
  ];
};

const checkTaxId: Check = ({ payerTaxId }) => {
  if (!filled(payerTaxId)) return [];

  const digits = stripSeparators(payerTaxId);

  if (!isDigits(digits, 13))
    return warning('payerTaxId', t.validation.payerTaxId);

  return isValidEmbg(digits)
    ? []
    : warning('payerTaxId', t.validation.payerTaxIdChecksum);
};

const checkDescription: Check = ({ description }, overflow) => {
  if (isDescriptionTooLong(description)) {
    return warning(
      'description',
      format(t.validation.description, {
        count: descriptionLength(description),
        max: DESCRIPTION_MAX_LENGTH,
      }),
    );
  }

  return overflow.has('description')
    ? warning('description', t.validation.descriptionOverflow)
    : [];
};

const amountMessages = () => ({
  decimals: t.validation.amountDecimals,
  format: t.validation.amountFormat,
  negative: t.validation.amountNegative,
});

const checkAmount: Check = ({ amount }, overflow) => {
  const parsed = parseAmount(amount);

  if (parsed && !parsed.ok)
    return warning('amount', amountMessages()[parsed.reason]);

  return overflow.has('amount') ? warning('amount', t.validation.tooLong) : [];
};

// In form order, so the summary reads top to bottom, left then right.
const checks = (): readonly Check[] => [
  overflowing('payerName', t.validation.payerName),
  optional('payerAccount', isValidPaymentAccount, t.validation.payerAccount),
  checkTaxId,
  checkDescription,
  optional('purposeCode', isValidPurposeCode, t.validation.purposeCode),
  optional('submissionDate', isValidFormDate, t.validation.date),
  optional('executionDate', isValidFormDate, t.validation.date),
  overflowing('payeeName', t.validation.payeeName),
  required('payeeAccount', isValidPaymentAccount, {
    empty: t.validation.payeeAccountEmpty,
    invalid: t.validation.payeeAccount,
  }),
  checkAmount,
  checkDestination,
  required('revenueCode', isValidRevenueCode, {
    empty: t.validation.revenueCodeEmpty,
    invalid: t.validation.revenueCode,
  }),
  optional('programme', isValidProgramme, t.validation.programme),
  overflowing('paymentSystem', t.validation.tooLong),
];

// Every problem with an order. Warnings never block printing. `overflow`
// lists the fields the renderer could not fit.
export const validateKtbOrder = (
  order: KtbOrder,
  overflow: ReadonlySet<string> = new Set(),
): FieldWarning[] => checks().flatMap((check) => check(order, overflow));
