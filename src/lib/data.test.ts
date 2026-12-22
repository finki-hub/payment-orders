import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { municipalities, presetsData } from '@/lib/presets';
import { purposeCodesData } from '@/lib/purpose-codes';
import { charCount } from '@/lib/text';
import {
  isValidBudgetUserAccount,
  isValidPaymentAccount,
  isValidProgramme,
  isValidPurposeCode,
  isValidRevenueCode,
  parseAmount,
} from '@/lib/validation';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;
const PRESET_ID = /^[a-z][\da-z-]*$/u;
const OLD_CODE = /^\d{2,3}$/u;

const readJson = (path: string): unknown =>
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- Tests read fixed files from this repository.
  JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

describe('src/data copies match docs/spec', () => {
  it.each(['finki-presets.json', 'purpose-codes.json', 'ktb-layout.json'])(
    '%s',
    (file) => {
      expect(readJson(`../data/${file}`)).toEqual(
        readJson(`../../docs/spec/${file}`),
      );
    },
  );
});

describe('finki-presets.json schema', () => {
  const raw = readJson('../data/finki-presets.json');

  it('has the top-level shape', () => {
    expect(isRecord(raw)).toBe(true);
    expect(typeof presetsData.updated).toBe('string');
    expect(presetsData.updated).toMatch(ISO_DATE);
  });

  it('has valid defaults', () => {
    const { defaults } = presetsData;

    expect(defaults.payeeName).toBe('Трезор на Министерството за финансии');
    expect(isValidPaymentAccount(defaults.payeeAccount)).toBe(true);
    expect(isValidProgramme(defaults.programme)).toBe(true);
    expect(isValidPurposeCode(defaults.purposeCode)).toBe(true);
    expect(
      defaults.paymentSystem === null ||
        typeof defaults.paymentSystem === 'string',
    ).toBe(true);
    expect(
      defaults.collectionAccount === null ||
        typeof defaults.collectionAccount === 'string',
    ).toBe(true);
  });

  it('has valid budget-user accounts', () => {
    for (const account of Object.values(presetsData.budgetUserAccounts)) {
      expect(typeof account.label).toBe('string');
      expect(isValidBudgetUserAccount(account.number)).toBe(true);
    }
  });

  it('has valid credit prices', () => {
    const ids = presetsData.creditPrices.map((entry) => entry.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(
      presetsData.creditPrices.map(({ label, price }) => [label, price]),
    ).toEqual([
      ['Државна квота', 205],
      ['Кофинансирање', 410],
      ['Стручни студии за програмирање', 615],
      ['Едногодишни магистерски студии', 1_845],
      ['Двогодишни магистерски студии', 1_281.25],
    ]);
  });

  it('has valid revenue codes', () => {
    for (const [code, label] of Object.entries(presetsData.revenueCodes)) {
      expect(isValidRevenueCode(code)).toBe(true);
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it('has valid, unique presets', () => {
    const ids = new Set<string>();
    const allowedKeys = new Set([
      'account',
      'amount',
      'amountHint',
      'choices',
      'creditCalculator',
      'description',
      'group',
      'id',
      'needsVerification',
      'perItem',
      'perSemester',
      'programme',
      'purposeCode',
      'revenueCode',
      'source',
      'title',
    ]);

    for (const preset of presetsData.presets) {
      expect(Object.keys(preset).every((key) => allowedKeys.has(key))).toBe(
        true,
      );
      expect(preset.id).toMatch(PRESET_ID);
      expect(ids.has(preset.id)).toBe(false);
      ids.add(preset.id);
      expect(preset.title.length).toBeGreaterThan(0);
      expect([
        ...Object.keys(presetsData.budgetUserAccounts),
        'municipality',
      ]).toContain(preset.account);
      expect(Object.keys(presetsData.revenueCodes)).toContain(
        preset.revenueCode,
      );
      expect(typeof preset.needsVerification).toBe('boolean');
      expect(preset.source.length).toBeGreaterThan(0);

      if (preset.amount !== null) {
        expect(parseAmount(preset.amount)).toMatchObject({ ok: true });
      }

      if (preset.description !== null) {
        expect(charCount(preset.description)).toBeLessThanOrEqual(140);
      }

      if (preset.amountHint !== undefined) {
        expect(typeof preset.amountHint).toBe('string');
      }
    }

    expect(ids.has('blank')).toBe(false);
  });

  it('puts every preset in a known group', () => {
    const groups = new Set(presetsData.groups.map((group) => group.id));

    expect(groups.size).toBe(presetsData.groups.length);
    for (const preset of presetsData.presets) {
      expect(groups.has(preset.group)).toBe(true);
    }
  });

  it('has variants whose first one is the preset default', () => {
    for (const preset of presetsData.presets) {
      const [first] = preset.choices ?? [];

      if (first) {
        expect(first.amount).toBe(preset.amount);
        expect(first.description).toBe(preset.description);
      }

      const choices = preset.choices ?? [];

      for (const choice of choices) {
        expect(choice.label.length).toBeGreaterThan(0);
        if (choice.amount !== null) {
          expect(parseAmount(choice.amount)).toMatchObject({ ok: true });
        }
        if (choice.description !== null) {
          expect(charCount(choice.description)).toBeLessThanOrEqual(140);
        }
      }

      if (!first && preset.perItem) {
        expect(parseAmount(preset.amount ?? '')).toMatchObject({
          deni: preset.perItem.amount * preset.perItem.default * 100,
          ok: true,
        });
      }
    }
  });
});

describe('purpose-codes.json schema', () => {
  it('has a pattern matching the validator', () => {
    expect(purposeCodesData.pattern).toBe('^(?=.*[A-Z])[A-Z0-9]{4}$');
  });

  it('has valid, unique codes', () => {
    const seen = new Set<string>();

    for (const entry of purposeCodesData.codes) {
      expect(isValidPurposeCode(entry.code)).toBe(true);
      expect(entry.code).toBe(entry.code.toUpperCase());
      expect(seen.has(entry.code)).toBe(false);
      seen.add(entry.code);
      expect(entry.name_en.length).toBeGreaterThan(0);
      expect(entry.name_mk === null || entry.name_mk.length > 0).toBe(true);
      expect(entry.group.length).toBeGreaterThan(0);

      const oldCodes = entry.oldCodes ?? [];

      for (const old of oldCodes) {
        expect(old).toMatch(OLD_CODE);
      }
    }

    expect(seen.has('STDY')).toBe(true);
  });
});

const MUNICIPALITY_CODE = /^\d{3}$/u;

describe('municipalities.json', () => {
  it('has unique three-digit codes and names', () => {
    const codes = municipalities.map((municipality) => municipality.code);

    expect(municipalities.length).toBeGreaterThan(80);
    expect(new Set(codes).size).toBe(codes.length);
    for (const municipality of municipalities) {
      expect(municipality.code).toMatch(MUNICIPALITY_CODE);
      expect(municipality.name.length).toBeGreaterThan(0);
    }
  });
});
