import { describe, expect, it } from 'vitest';

import { findField, ktbLayout } from '@/lib/forms/ktb-layout';
import { boxWidth } from '@/lib/forms/layout';
import { charCount } from '@/lib/text';
import { fitText, type Measure, wrapText } from '@/lib/text-fit';

// Every character is 10 units wide at size 20, scaling with the size.
const mono: Measure = (text, size) => charCount(text) * size * 0.5;

describe('wrapText', () => {
  it('wraps by words with per-line widths', () => {
    // Row 1 holds 10 characters, later rows 20.
    expect(
      wrapText('aaaa bbbb cccc dddd eeee', {
        fontSize: 20,
        lineWidths: [100, 200],
        measure: mono,
      }),
    ).toEqual(['aaaa bbbb', 'cccc dddd eeee']);
  });

  it('breaks a word longer than the line', () => {
    expect(
      wrapText('abcdefghijklmno', {
        fontSize: 20,
        lineWidths: [100],
        measure: mono,
      }),
    ).toEqual(['abcdefghij', 'klmno']);
  });

  it('collapses whitespace', () => {
    expect(
      wrapText('  a   b  ', { fontSize: 20, lineWidths: [100], measure: mono }),
    ).toEqual(['a b']);
  });
});

describe('fitText', () => {
  it('keeps the size when the text fits', () => {
    expect(
      fitText({
        fontSize: 20,
        lineWidths: [100],
        maxLines: 1,
        measure: mono,
        minFontSize: 14,
      })('short'),
    ).toEqual({ fontSize: 20, lines: ['short'], overflow: false });
  });

  it('shrinks before overflowing', () => {
    // 12 characters need 120 units at 20, 108 at 18.
    const result = fitText({
      fontSize: 20,
      lineWidths: [110],
      maxLines: 1,
      measure: mono,
      minFontSize: 14,
    })('abcdefghijkl');

    expect(result.overflow).toBe(false);
    expect(result.fontSize).toBeLessThan(20);
    expect(result.lines).toEqual(['abcdefghijkl']);
  });

  it('reports an overflow instead of cutting silently', () => {
    const result = fitText({
      fontSize: 20,
      lineWidths: [50],
      maxLines: 1,
      measure: mono,
      minFontSize: 14,
    })('a'.repeat(40));

    expect(result.overflow).toBe(true);
    expect(result.fontSize).toBe(14);
  });

  it('returns nothing for empty text', () => {
    expect(
      fitText({
        fontSize: 20,
        lineWidths: [50],
        maxLines: 1,
        measure: mono,
        minFontSize: 14,
      })('  ').lines,
    ).toEqual([]);
  });
});

describe('КТБ description rows', () => {
  const field = findField(ktbLayout, 'description', 'multiline');
  const widths = field.rows.map((row) => boxWidth(row) - 2 * field.padX);

  it('has a narrower first row that stops at the Шифра cells', () => {
    expect(field.rows[0]?.[2]).toBe(491);
    expect(widths[0]).toBeLessThan(widths[1] ?? 0);
    expect(widths[1]).toBe(widths[2]);
  });

  it('fits 140 characters of real words into three rows', () => {
    const text =
      'Повикување на број 12345678901 Одлука на УКИМ за ИКСА, ФИНКИ, уплата за студиска 2026/2027 година, прв циклус студии, редовни студенти';
    const result = fitText({
      fontSize: 18,
      lineWidths: widths,
      maxLines: 3,
      measure: mono,
      minFontSize: 14,
    })(text.slice(0, 140));

    expect(result.overflow).toBe(false);
    expect(result.lines.length).toBeLessThanOrEqual(3);
    expect(result.lines.join(' ')).toBe(text.slice(0, 140).trim());
  });

  it('puts less text on row 1 than on row 2', () => {
    const words = 'ааааа '.repeat(30).trim();
    const lines = wrapText(words, {
      fontSize: 18,
      lineWidths: widths,
      measure: mono,
    });

    expect(lines[0]?.length ?? 0).toBeLessThan(lines[1]?.length ?? 0);
  });
});
