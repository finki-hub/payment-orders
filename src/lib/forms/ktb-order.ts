import { type Preset, presetsData, type PresetsFile } from '@/lib/presets';

export type KtbFieldId = keyof KtbOrder;

// Raw user input for a КТБ, keyed by the field ids in ktb-layout.json.
// Display strings (formatted amount, IBAN, wrapped lines) are derived.
export type KtbOrder = {
  amount: string;
  budgetUserAccount: string;
  collectionAccount: string;
  description: string;
  executionDate: string;
  payeeAccount: string;
  payeeName: string;
  payerAccount: string;
  payerName: string;
  payerTaxId: string;
  paymentSystem: string;
  programme: string;
  purposeCode: string;
  revenueCode: string;
  submissionDate: string;
};

// Fields that identify the payer. They never leave the browser.
export const PERSONAL_FIELDS = [
  'payerName',
  'payerTaxId',
  'payerAccount',
] as const satisfies readonly KtbFieldId[];

export type PersonalFieldId = (typeof PERSONAL_FIELDS)[number];

// Fields a preset fills in; "reset to preset" restores exactly these.
export const PRESET_FIELDS = [
  'payeeName',
  'payeeAccount',
  'budgetUserAccount',
  'revenueCode',
  'programme',
  'collectionAccount',
  'amount',
  'description',
  'purposeCode',
  'paymentSystem',
  'submissionDate',
  'executionDate',
] as const satisfies readonly KtbFieldId[];

export const KTB_FIELD_IDS: readonly KtbFieldId[] = [
  ...PERSONAL_FIELDS,
  ...PRESET_FIELDS,
];

const fieldSet = new Set<string>(KTB_FIELD_IDS);

export const isKtbFieldId = (id: string): id is KtbFieldId => fieldSet.has(id);

const personalSet = new Set<string>(PERSONAL_FIELDS);

export const isPersonalField = (id: string): id is PersonalFieldId =>
  personalSet.has(id);

export const emptyOrder = (): KtbOrder => ({
  amount: '',
  budgetUserAccount: '',
  collectionAccount: '',
  description: '',
  executionDate: '',
  payeeAccount: '',
  payeeName: '',
  payerAccount: '',
  payerName: '',
  payerTaxId: '',
  paymentSystem: '',
  programme: '',
  purposeCode: '',
  revenueCode: '',
  submissionDate: '',
});

// "Празен налог": only the Treasury payee.
export const blankOrder = (data: PresetsFile = presetsData): KtbOrder => ({
  ...emptyOrder(),
  payeeAccount: data.defaults.payeeAccount,
  payeeName: data.defaults.payeeName,
});

// The order a preset describes, with empty payer fields. Null stays empty.
export const presetToOrder = (
  preset: Preset,
  data: PresetsFile = presetsData,
): KtbOrder => ({
  ...emptyOrder(),
  amount: preset.amount ?? '',
  // A municipality's account waits for the payer to pick one.
  budgetUserAccount:
    preset.account === 'municipality'
      ? ''
      : data.budgetUserAccounts[preset.account].number,
  collectionAccount: data.defaults.collectionAccount ?? '',
  description: preset.description ?? '',
  payeeAccount: data.defaults.payeeAccount,
  payeeName: data.defaults.payeeName,
  paymentSystem: data.defaults.paymentSystem ?? '',
  programme: preset.programme ?? data.defaults.programme,
  purposeCode:
    preset.purposeCode === undefined
      ? data.defaults.purposeCode
      : (preset.purposeCode ?? ''),
  revenueCode: preset.revenueCode,
});

// Applies the preset's values, keeping whatever the payer typed about themselves.
export const withPresetValues = (
  current: KtbOrder,
  base: KtbOrder,
): KtbOrder => {
  const next = { ...base };

  for (const id of PERSONAL_FIELDS) {
    next[id] = current[id];
  }

  return next;
};
