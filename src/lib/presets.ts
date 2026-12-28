import presetsJson from '@/data/finki-presets.json';
import municipalitiesJson from '@/data/municipalities.json';
import { t } from '@/lib/i18n';

export type BudgetUserKey = 'finki' | 'ukim';

// Participation per ECTS credit, in denars, for each kind of study. With
// credits, every semester costs the same and has that many.
export type CreditPrice = {
  credits?: number;
  id: string;
  label: string;
  price: number;
};

export type Municipality = { code: string; name: string };

export type Preset = {
  account: PresetAccount;
  amount: null | string;
  amountHint?: string;
  // Variants that fill the amount and description; the first is the default.
  choices?: PresetChoice[];
  // Shows the participation calculator (credits × price per credit).
  creditCalculator?: boolean;
  description: null | string;
  group: string;
  id: string;
  needsVerification: boolean;
  perItem?: PresetPerItem;
  // Due every semester, or only in the winter one (the semester planner).
  perSemester?: 'every' | 'winter';
  // Overrides the defaults; null leaves the field empty.
  programme?: string;
  purposeCode?: null | string;
  revenueCode: string;
  source: string;
  title: string;
};

// Who receives a preset's money: a budget user, or the payer's municipality
// (public revenues such as the administrative fee).
export type PresetAccount = 'municipality' | BudgetUserKey;

// A fixed variant of a preset, such as "Дупликат индекс" for the index.
export type PresetChoice = {
  amount: null | string;
  description: null | string;
  id: string;
  label: string;
};

export type PresetGroup = { id: string; title: string };

// A fee paid once per item, such as per exam.
export type PresetPerItem = { amount: number; default: number; label: string };

export type PresetsFile = {
  budgetUserAccounts: Record<BudgetUserKey, { label: string; number: string }>;
  creditPrices: CreditPrice[];
  defaults: {
    collectionAccount: null | string;
    payeeAccount: string;
    payeeName: string;
    paymentSystem: null | string;
    programme: string;
    purposeCode: string;
  };
  groups: PresetGroup[];
  presets: Preset[];
  revenueCodes: Record<string, string>;
  updated: string;
};

export const presetsData = presetsJson as PresetsFile;
export const presets: readonly Preset[] = presetsData.presets;

export const municipalities: readonly Municipality[] =
  municipalitiesJson.municipalities;

// The public-revenue account for administrative fees: 840-XXX-03161, where
// the three digits are the payer's municipality.
export const municipalityAccount = (code: string): string => `840${code}03161`;

export const findMunicipality = (
  code: null | string | undefined,
): Municipality | undefined =>
  municipalities.find((municipality) => municipality.code === code);

// The purpose code to suggest: the preset's own, else the default for study
// costs. Null when there is nothing to suggest.
export const suggestedPurposeCode = (
  preset: Preset | undefined,
): null | string => {
  if (preset === undefined) return null;

  return preset.purposeCode === undefined
    ? presetsData.defaults.purposeCode
    : preset.purposeCode;
};

// The "Празен налог" choice: only the Treasury defaults.
export const BLANK_PRESET_ID = 'blank';

export const findPreset = (id: null | string | undefined): Preset | undefined =>
  presets.find((preset) => preset.id === id);

export const isPresetId = (id: unknown): id is string =>
  typeof id === 'string' &&
  (id === BLANK_PRESET_ID || findPreset(id) !== undefined);

// Names from the preset data, in the current language.
export const presetTitle = (preset: Preset): string =>
  t.data?.presets[preset.id]?.title ?? preset.title;

export const presetAmountHint = (preset: Preset): string | undefined =>
  preset.amountHint === undefined
    ? undefined
    : (t.data?.presets[preset.id]?.amountHint ?? preset.amountHint);

export const budgetUserLabel = (key: string): string =>
  t.data?.budgetUsers[key] ??
  presetsData.budgetUserAccounts[key as BudgetUserKey].label;

export const revenueCodeLabel = (code: string): string =>
  t.data?.revenueCodes[code] ?? presetsData.revenueCodes[code] ?? code;

export const creditPriceLabel = (price: CreditPrice): string =>
  t.data?.creditPrices[price.id] ?? price.label;

// The amount follows choices on the page: credits, a variant or a count.
// A municipality also has to be picked, next to the amount.
export const amountVaries = (preset: Preset | undefined): boolean =>
  Boolean(
    preset?.creditCalculator ??
    preset?.choices ??
    preset?.perItem ??
    preset?.account === 'municipality',
  );

export const groupTitle = (group: PresetGroup): string =>
  t.data?.groups[group.id] ?? group.title;

export const choiceLabel = (preset: Preset, choice: PresetChoice): string =>
  t.data?.presets[preset.id]?.choices?.[choice.id] ?? choice.label;

export const perItemLabel = (preset: Preset, perItem: PresetPerItem): string =>
  t.data?.presets[preset.id]?.perItem ?? perItem.label;

// "ФИНКИ" / "УКИМ": the account owner without the parenthesised detail.
export const ownerShortLabel = (key: PresetAccount): string => {
  if (key === 'municipality') return t.presets.municipalityOwner;

  const label = budgetUserLabel(key);
  const end = label.indexOf(' (');

  return end === -1 ? label : label.slice(0, end);
};

// Which known budget user an account number belongs to, if any.
export const budgetUserFor = (account: string): BudgetUserKey | null => {
  const digits = account.replaceAll(/\D/gu, '');
  const entry = Object.entries(presetsData.budgetUserAccounts).find(
    ([, value]) => value.number === digits,
  );

  return entry ? (entry[0] as BudgetUserKey) : null;
};
