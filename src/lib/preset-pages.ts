// Relative imports: vite.config.js loads this file to write the preset pages.
import presetsJson from '../data/finki-presets.json';
import { CANONICAL_URL } from './constants';
import { format, type Translations } from './i18n';

type PresetEntry = (typeof presetsJson.presets)[number];

const ownerKeys = new Set(Object.keys(presetsJson.budgetUserAccounts));

// Every preset has its own page at /<id>/; the blank order lives at /.
export const PRESET_PAGE_IDS: readonly string[] = presetsJson.presets.map(
  (preset) => preset.id,
);

// Names a preset's variant on its page: /other-finki/?choice=withdrawal.
export const CHOICE_PARAM = 'choice';

export const presetPagePath = (id: null | string): string =>
  id !== null && PRESET_PAGE_IDS.includes(id) ? `/${id}/` : '/';

const PRESET_PATH = /^\/(?<id>[\da-z-]+)\/?$/u;

export const presetFromPath = (pathname: string): null | string => {
  const id = PRESET_PATH.exec(pathname)?.groups?.['id'] ?? null;

  return id !== null && PRESET_PAGE_IDS.includes(id) ? id : null;
};

export type PageMeta = { description: string; title: string; url: string };

const ownerLabel = (preset: PresetEntry, t: Translations): string => {
  const key = preset.account;

  if (key === 'municipality') return t.presets.municipalityOwner;

  const label =
    t.data?.budgetUsers[key] ??
    (ownerKeys.has(key)
      ? presetsJson.budgetUserAccounts[
          key as keyof typeof presetsJson.budgetUserAccounts
        ].label
      : key);
  const end = label.indexOf(' (');

  return end === -1 ? label : label.slice(0, end);
};

// The title, description and address of a page, in the given language.
export const pageMeta = (
  presetId: null | string,
  t: Translations,
): PageMeta => {
  const preset = presetsJson.presets.find((entry) => entry.id === presetId);

  if (preset === undefined) {
    return {
      description: t.metadata.description,
      title: t.metadata.title,
      url: CANONICAL_URL,
    };
  }

  const title = t.data?.presets[preset.id]?.title ?? preset.title;
  const amount =
    preset.amount === null
      ? t.presets.amountHintDefault
      : `${preset.amount} ${t.presets.currency}`;

  return {
    description: format(t.metadata.presetDescription, {
      amount,
      owner: ownerLabel(preset, t),
      title,
    }),
    // Like the other FINKI Hub sites: "<item> · <site>".
    title: `${title} · ${t.metadata.title}`,
    url: `${CANONICAL_URL}${presetPagePath(preset.id)}`,
  };
};
