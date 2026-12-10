import { type KtbFieldId, type KtbOrder } from '@/lib/forms/ktb-order';
import { format, t } from '@/lib/i18n';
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

const v = t.validation;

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

const checkTaxId: Check = ({ payerTaxId }) => {
  if (!filled(payerTaxId)) return [];

  const digits = stripSeparators(payerTaxId);

  if (!isDigits(digits, 13)) return warning('payerTaxId', v.payerTaxId);

  return isValidEmbg(digits) ? [] : warning('payerTaxId', v.payerTaxIdChecksum);
};

const checkDescription: Check = ({ description }, overflow) => {
  if (isDescriptionTooLong(description)) {
    return warning(
      'description',
      format(v.description, {
        count: descriptionLength(description),
        max: DESCRIPTION_MAX_LENGTH,
      }),
    );
  }

  return overflow.has('description')
    ? warning('description', v.descriptionOverflow)
    : [];
};

const AMOUNT_MESSAGES = {
  decimals: v.amountDecimals,
  format: v.amountFormat,
  negative: v.amountNegative,
} as const;

const checkAmount: Check = ({ amount }, overflow) => {
  const parsed = parseAmount(amount);

  if (parsed && !parsed.ok)
    return warning('amount', AMOUNT_MESSAGES[parsed.reason]);

  return overflow.has('amount') ? warning('amount', v.tooLong) : [];
};

// In form order, so the summary reads top to bottom, left then right.
const CHECKS: readonly Check[] = [
  overflowing('payerName', v.payerName),
  optional('payerAccount', isValidPaymentAccount, v.payerAccount),
  checkTaxId,
  checkDescription,
  optional('purposeCode', isValidPurposeCode, v.purposeCode),
  optional('submissionDate', isValidFormDate, v.date),
  optional('executionDate', isValidFormDate, v.date),
  overflowing('payeeName', v.payeeName),
  required('payeeAccount', isValidPaymentAccount, {
    empty: v.payeeAccountEmpty,
    invalid: v.payeeAccount,
  }),
  checkAmount,
  optional('collectionAccount', isValidCollectionAccount, v.collectionAccount),
  required('budgetUserAccount', isValidBudgetUserAccount, {
    empty: v.budgetUserAccountEmpty,
    invalid: v.budgetUserAccount,
  }),
  required('revenueCode', isValidRevenueCode, {
    empty: v.revenueCodeEmpty,
    invalid: v.revenueCode,
  }),
  optional('programme', isValidProgramme, v.programme),
  overflowing('paymentSystem', v.tooLong),
];

// Every problem with an order. Warnings never block printing. `overflow`
// lists the fields the renderer could not fit.
export const validateKtbOrder = (
  order: KtbOrder,
  overflow: ReadonlySet<string> = new Set(),
): FieldWarning[] => CHECKS.flatMap((check) => check(order, overflow));
