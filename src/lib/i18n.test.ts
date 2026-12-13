import { describe, expect, it } from 'vitest';

import { KTB_FIELD_IDS } from '@/lib/forms/ktb-order';
import { translations } from '@/lib/i18n';
import { presetsData } from '@/lib/presets';

const EM_DASH = '\u{2014}';
const PLACEHOLDERS = /\{\w+\}/gu;

const byText = (a: string, b: string) => a.localeCompare(b);

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap((entry) => strings(entry));
  }

  return [];
};

describe('translations', () => {
  const others = Object.entries(translations).filter(([code]) => code !== 'mk');

  it.each(others)(
    '%s names every preset, account, code and price',
    (_code, t) => {
      expect(Object.keys(t.data?.presets ?? {}).toSorted(byText)).toEqual(
        presetsData.presets.map((preset) => preset.id).toSorted(byText),
      );

      for (const preset of presetsData.presets) {
        const names = t.data?.presets[preset.id];

        expect(names?.amountHint === undefined).toBe(
          preset.amountHint === undefined,
        );
        expect(Object.keys(names?.choices ?? {}).toSorted(byText)).toEqual(
          (preset.choices ?? []).map((choice) => choice.id).toSorted(byText),
        );
        expect(names?.perItem === undefined).toBe(preset.perItem === undefined);
      }

      expect(Object.keys(t.data?.groups ?? {}).toSorted(byText)).toEqual(
        presetsData.groups.map((group) => group.id).toSorted(byText),
      );

      expect(Object.keys(t.data?.budgetUsers ?? {}).toSorted(byText)).toEqual(
        Object.keys(presetsData.budgetUserAccounts).toSorted(byText),
      );
      expect(Object.keys(t.data?.revenueCodes ?? {}).toSorted(byText)).toEqual(
        Object.keys(presetsData.revenueCodes).toSorted(byText),
      );
      expect(Object.keys(t.data?.creditPrices ?? {}).toSorted(byText)).toEqual(
        presetsData.creditPrices.map((entry) => entry.id).toSorted(byText),
      );
      expect(Object.keys(t.fieldLabels ?? {}).toSorted(byText)).toEqual(
        [...KTB_FIELD_IDS].toSorted(byText),
      );
    },
  );

  it.each(Object.entries(translations))(
    '%s keeps every placeholder and has no em dashes',
    (_code, t) => {
      const mk = translations.mk;

      expect(t.preview.ariaLabel.match(PLACEHOLDERS)?.toSorted(byText)).toEqual(
        mk.preview.ariaLabel.match(PLACEHOLDERS)?.toSorted(byText),
      );
      expect(strings(t).some((text) => text.includes(EM_DASH))).toBe(false);
    },
  );
});
