import { describe, expect, it } from 'vitest';

import type { Box } from '@/lib/forms/layout';

import { ktbFonts, ktbLayout } from '@/lib/forms/ktb-layout';
import { KTB_FIELD_IDS } from '@/lib/forms/ktb-order';

const NON_INPUT_FIELDS = new Set(['bankStamp', 'payerSignature']);

const boxesOf = (value: unknown): Box[] => {
  if (Array.isArray(value)) {
    return value.length === 4 && value.every((n) => typeof n === 'number')
      ? [value as unknown as Box]
      : value.flatMap((item) => boxesOf(item));
  }

  return typeof value === 'object' && value !== null
    ? Object.values(value).flatMap((item) => boxesOf(item))
    : [];
};

describe('ktb-layout.json integrity', () => {
  const { height, width } = ktbLayout.canvas;

  it('is the КТБ (Образец 7) on a 1250×770 canvas', () => {
    expect(ktbLayout.form).toBe('KTB');
    expect(ktbLayout.templateNumber).toBe(7);
    expect([width, height]).toEqual([1_250, 770]);
  });

  it('only uses known field ids, each once', () => {
    const ids = ktbLayout.fields.map((field) => field.id);
    const known = new Set<string>([...KTB_FIELD_IDS, ...NON_INPUT_FIELDS]);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(known.has(id), id).toBe(true);
    }
    for (const id of KTB_FIELD_IDS) {
      expect(ids, id).toContain(id);
    }
  });

  it('keeps every box inside the canvas and well-formed', () => {
    const boxes = [...boxesOf(ktbLayout.static), ...boxesOf(ktbLayout.fields)];

    expect(boxes.length).toBeGreaterThanOrEqual(30);
    for (const [x0, y0, x1, y1] of boxes) {
      expect(x0).toBeGreaterThanOrEqual(0);
      expect(y0).toBeGreaterThanOrEqual(0);
      expect(x1).toBeLessThanOrEqual(width);
      expect(y1).toBeLessThanOrEqual(height);
      expect(x1).toBeGreaterThan(x0);
      expect(y1).toBeGreaterThan(y0);
    }
  });

  it('keeps every label inside the canvas', () => {
    for (const field of ktbLayout.fields) {
      if (field.labelAt) {
        expect(field.labelAt[0]).toBeLessThan(width);
        expect(field.labelAt[1]).toBeLessThan(height);
      }
      if (field.label !== null) {
        expect(field.labelAt, field.id).toBeDefined();
      }
    }
  });

  it('reads the typography block', () => {
    expect(ktbFonts.label).toEqual({ size: 14, weight: 600 });
    expect(ktbFonts.value).toEqual({ size: 18, weight: 400 });
    expect(ktbFonts.cell).toEqual({ size: 21, weight: 400 });
    expect(ktbFonts.prefix).toEqual({ size: 24, weight: 700 });
  });

  it('has the official title and labels verbatim', () => {
    const title = ktbLayout.static.find((element) => element.id === 'title');

    expect(title && 'lines' in title ? title.lines : null).toEqual([
      'Платен налог',
      'Кредитен трансфер кон буџетските корисници - КТБ',
    ]);
    expect(
      ktbLayout.fields.find((field) => field.id === 'payerName')?.label,
    ).toBe('Наименување на плаќачот');
  });
});
