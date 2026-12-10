import { describe, expect, it } from 'vitest';

import { isVisibleField, visibleEditorSections } from '@/lib/forms/ktb-fields';
import { baseOrderFor } from '@/lib/share';

const fieldIds = (advanced: boolean, presetId: string) =>
  visibleEditorSections(advanced, baseOrderFor(presetId)).flatMap((section) =>
    section.fields.map((field) => field.id),
  );

describe('simple mode', () => {
  it('asks only for the name and ЕМБГ when the preset fills the rest', () => {
    expect(fieldIds(false, 'iksa')).toEqual(['payerName', 'payerTaxId']);
  });

  it('also asks for what the preset leaves empty', () => {
    expect(fieldIds(false, 'participation')).toContain('amount');
    expect(fieldIds(false, 'graduation-documents')).toEqual(
      expect.arrayContaining(['amount', 'description']),
    );
  });

  it('never shows the payee or date sections', () => {
    const sections = visibleEditorSections(
      false,
      baseOrderFor('participation'),
    );

    expect(sections.map((section) => section.id)).not.toContain('payee');
    expect(sections.map((section) => section.id)).not.toContain('dates');
  });

  it('advanced mode shows every field', () => {
    expect(fieldIds(true, 'iksa')).toHaveLength(15);
    expect(isVisibleField('purposeCode', true, baseOrderFor('iksa'))).toBe(
      true,
    );
    expect(isVisibleField('purposeCode', false, baseOrderFor('iksa'))).toBe(
      false,
    );
  });
});
