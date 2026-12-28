import {
  blankOrder,
  isPersonalField,
  KTB_FIELD_IDS,
  type KtbFieldId,
  type KtbOrder,
  presetToOrder,
} from '@/lib/forms/ktb-order';
import { CHOICE_PARAM } from '@/lib/preset-pages';
import { BLANK_PRESET_ID, findPreset, isPresetId } from '@/lib/presets';

// Share links carry the preset and any edited non-personal fields. Personal
// fields (name, ЕМБГ, account) are never written and never read.

export const PRESET_PARAM = 'preset';
const MAX_PARAM_LENGTH = 200;

export const SHAREABLE_FIELDS: readonly KtbFieldId[] = KTB_FIELD_IDS.filter(
  (id) => !isPersonalField(id),
);

// The order a preset id starts from. Unknown ids fall back to the blank form.
export const baseOrderFor = (presetId: null | string): KtbOrder => {
  const preset = findPreset(presetId);

  return preset ? presetToOrder(preset) : blankOrder();
};

export type ShareOptions = {
  // The description is free text a student may have put their name or index
  // number into, so it is shared only when they ask for it.
  includeDescription?: boolean;
};

const normalizePresetId = (presetId: null | string): string =>
  presetId !== null && isPresetId(presetId) ? presetId : BLANK_PRESET_ID;

// Non-personal fields that differ from the preset, in form order.
export const changedShareFields = (
  presetId: null | string,
  order: KtbOrder,
): KtbFieldId[] => {
  const base = baseOrderFor(normalizePresetId(presetId));

  return SHAREABLE_FIELDS.filter((field) => order[field] !== base[field]);
};

export const encodeShareParams = (
  presetId: null | string,
  order: KtbOrder,
  { includeDescription = false }: ShareOptions = {},
): URLSearchParams => {
  const params = new URLSearchParams({
    [PRESET_PARAM]: normalizePresetId(presetId),
  });

  for (const field of changedShareFields(presetId, order)) {
    if (field !== 'description' || includeDescription) {
      params.set(field, order[field].slice(0, MAX_PARAM_LENGTH));
    }
  }

  return params;
};

// pageUrl is the address without its query, e.g. origin + pathname.
export const buildShareUrl = (
  pageUrl: string,
  {
    choiceId = null,
    order,
    presetId,
  }: { choiceId?: null | string; order: KtbOrder; presetId: null | string },
  options: ShareOptions = {},
): string => {
  const params = encodeShareParams(presetId, order, options);

  if (choiceId !== null) params.set(CHOICE_PARAM, choiceId);

  return `${pageUrl}?${params.toString()}`;
};

export type DecodedShare = {
  overrides: Partial<Record<KtbFieldId, string>>;
  presetId: null | string;
};

export const decodeShareParams = (search: string): DecodedShare => {
  const params = new URLSearchParams(search);
  const rawPreset = params.get(PRESET_PARAM);
  const presetId = isPresetId(rawPreset) ? rawPreset : null;
  const overrides: Partial<Record<KtbFieldId, string>> = {};

  for (const field of SHAREABLE_FIELDS) {
    const value = params.get(field);

    if (value !== null) {
      overrides[field] = value.slice(0, MAX_PARAM_LENGTH);
    }
  }

  return { overrides, presetId };
};

// Starting order for a URL: preset values, then shared overrides.
export const orderFromSearch = (
  search: string,
): { order: KtbOrder; presetId: null | string } => {
  const { overrides, presetId } = decodeShareParams(search);

  return { order: { ...baseOrderFor(presetId), ...overrides }, presetId };
};
