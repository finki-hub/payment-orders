import presetsJson from '@/data/finki-presets.json';

export type BudgetUserKey = 'finki' | 'ukim';

// Participation per ECTS credit, in denars, for each kind of study.
export type CreditPrice = { id: string; label: string; price: number };

export type Preset = {
  account: BudgetUserKey;
  amount: null | string;
  amountHint?: string;
  // Shows the participation calculator (credits × price per credit).
  creditCalculator?: boolean;
  description: null | string;
  id: string;
  needsVerification: boolean;
  revenueCode: string;
  source: string;
  title: string;
};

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
  presets: Preset[];
  revenueCodes: Record<string, string>;
  updated: string;
};

export const presetsData = presetsJson as PresetsFile;
export const presets: readonly Preset[] = presetsData.presets;

// The "Празен налог" choice: only the Treasury defaults.
export const BLANK_PRESET_ID = 'blank';

export const findPreset = (id: null | string | undefined): Preset | undefined =>
  presets.find((preset) => preset.id === id);

export const isPresetId = (id: unknown): id is string =>
  typeof id === 'string' &&
  (id === BLANK_PRESET_ID || findPreset(id) !== undefined);

// "ФИНКИ" / "УКИМ": the account owner without the parenthesised detail.
export const ownerShortLabel = (key: BudgetUserKey): string => {
  const { label } = presetsData.budgetUserAccounts[key];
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
