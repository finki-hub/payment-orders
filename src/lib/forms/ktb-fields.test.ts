import { describe, expect, it } from 'vitest';

import { isVisibleField, visibleEditorSections } from '@/lib/forms/ktb-fields';
import { baseOrderFor } from '@/lib/share';

const fieldIds = (advanced: boolean, presetId: string, amountVaries = false) =>
  visibleEditorSections({
    advanced,
    amountVaries,
    base: baseOrderFor(presetId),
  }).flatMap((section) => section.fields.map((field) => field.id));

describe('simple mode', () => {
  it('asks only for the name and ЕМБГ when the preset fills the rest', () => {
    expect(fieldIds(false, 'iksa')).toEqual(['payerName', 'payerTaxId']);
  });

  it('also asks for what the preset leaves empty', () => {
    expect(fieldIds(false, 'participation')).toContain('amount');
    expect(fieldIds(false, 'other-finki')).toEqual(
      expect.arrayContaining(['amount', 'description']),
    );
    expect(fieldIds(false, 'iksa')).not.toContain('amount');
  });

  it('keeps the amount when the preset works it out from choices', () => {
    expect(fieldIds(false, 'index', true)).toContain('amount');
  });

  it('never shows the payee or date sections', () => {
    const sections = visibleEditorSections({
      advanced: false,
      base: baseOrderFor('participation'),
    });

    expect(sections.map((section) => section.id)).not.toContain('payee');
    expect(sections.map((section) => section.id)).not.toContain('dates');
  });

  it('advanced mode shows every field', () => {
    expect(fieldIds(true, 'iksa')).toHaveLength(15);
    expect(
      isVisibleField('purposeCode', {
        advanced: true,
        base: baseOrderFor('iksa'),
      }),
    ).toBe(true);
    expect(
      isVisibleField('purposeCode', {
        advanced: false,
        base: baseOrderFor('iksa'),
      }),
    ).toBe(false);
  });
});
