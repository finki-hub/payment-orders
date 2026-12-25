import { type CreditChoice, participationTotal } from '@/lib/credits';
import {
  type Preset,
  type PresetChoice,
  presets,
  presetsData,
} from '@/lib/presets';
import { parseAmount } from '@/lib/validation';

// Amounts are whole deni (1/100 of a denar), as the validator counts them.
const deniOf = (amount: null | string): null | number => {
  if (amount === null) return null;
  const parsed = parseAmount(amount);

  return parsed?.ok ? parsed.deni : null;
};

// "6150,00", the form's own amount format.
export const amountFromDeni = (deni: number): string =>
  `${String(Math.floor(deni / 100))},${String(deni % 100).padStart(2, '0')}`;

// "6.150,00", for reading on screen.
export const displayDeni = (deni: number): string => {
  const [whole = '', fraction = ''] = amountFromDeni(deni).split(',', 2);
  const groups: string[] = [];

  for (let end = whole.length; end > 0; end -= 3) {
    groups.unshift(whole.slice(Math.max(0, end - 3), end));
  }

  return `${groups.join('.')},${fraction}`;
};

// Whole denars drop the ",00", for lists that should be quick to scan.
export const shortDeni = (deni: number): string =>
  deni % 100 === 0 ? displayDeni(deni).slice(0, -3) : displayDeni(deni);

export const findChoice = (
  preset: Preset,
  choiceId: null | string,
): PresetChoice | undefined =>
  preset.choices?.find((choice) => choice.id === choiceId) ??
  preset.choices?.[0];

// What a preset's variant and count come to, or null when the student
// types the amount in.
export const variantDeni = (
  preset: Preset,
  choiceId: null | string,
  count: number,
): null | number => {
  const choice = findChoice(preset, choiceId);
  const base = choice ? deniOf(choice.amount) : deniOf(preset.amount);
  const perItem = preset.perItem;

  if (perItem === undefined) return base;
  const items = count * perItem.amount * 100;

  // With a per-item fee the preset amount already holds the default count.
  const fixed =
    choice === undefined
      ? (base ?? 0) - perItem.default * perItem.amount * 100
      : (base ?? 0);

  return fixed + items;
};

// What the form takes from a preset's variant and count.
export const variantValues = (
  preset: Preset,
  choiceId: null | string,
  count: number,
): { amount: string; description?: string } => {
  const deni = variantDeni(preset, choiceId, count);
  const choice = findChoice(preset, choiceId);

  return {
    amount: deni === null ? '' : amountFromDeni(deni),
    ...(choice && { description: choice.description ?? '' }),
  };
};

// Participation in deni, split into equal instalments, each rounded up to a
// whole denar.
export const participationDeni = (
  choice: CreditChoice,
  instalments = 1,
): null | number => {
  const total = participationTotal(
    choice.credits,
    presetsData.creditPrices.find((entry) => entry.id === choice.quotaId),
  );

  return total === null ? null : Math.ceil(total / instalments) * 100;
};

export type Season = 'summer' | 'winter';

// Winter enrolment runs from autumn to the end of January.
export const seasonOfMonth = (month: number): Season =>
  month === 0 || month >= 7 ? 'winter' : 'summer';

export const currentSeason = (): Season =>
  // eslint-disable-next-line unicorn/prefer-temporal -- No Temporal polyfill is bundled and browser support is still uneven.
  seasonOfMonth(new Date().getMonth());

export type PlanItem = {
  // Null while the participation cannot be worked out yet.
  deni: null | number;
  due: boolean;
  preset: Preset;
};

// Every payment due for a semester, with its amount, and their total.
export const semesterPlan = (
  season: Season,
  choice: CreditChoice,
): { items: PlanItem[]; totalDeni: null | number } => {
  const items = presets
    .filter((preset) => preset.perSemester !== undefined)
    .map((preset) => ({
      deni: preset.creditCalculator
        ? participationDeni(choice)
        : deniOf(preset.amount),
      due: preset.perSemester === 'every' || season === 'winter',
      preset,
    }));
  const due = items.filter((item) => item.due);
  const totalDeni = due.every((item) => item.deni !== null)
    ? due.reduce((sum, item) => sum + (item.deni ?? 0), 0)
    : null;

  return { items, totalDeni };
};
