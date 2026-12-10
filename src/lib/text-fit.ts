import { chars } from '@/lib/text';

// Word wrapping and shrink-to-fit behind an injectable measure function, so the
// logic is testable without a canvas.

export type FitOptions = {
  fontSize: number;
  fontWeight?: number;
  // Max width of each line; the last entry applies to any further lines.
  lineWidths: readonly number[];
  maxLines: number;
  measure: Measure;
  minFontSize: number;
  step?: number;
};

export type FitResult = {
  fontSize: number;
  lines: string[];
  // True when the text does not fit even at the minimum size.
  overflow: boolean;
};

export type Measure = (
  text: string,
  fontSize: number,
  fontWeight: number,
) => number;

const WHITESPACE = /\s+/u;

const widthAt = (widths: readonly number[], index: number): number =>
  widths[Math.min(index, widths.length - 1)] ?? 0;

// Splits a word that is wider than the line into pieces that fit.
const breakWord = (word: string, fits: (text: string) => boolean): string[] => {
  const pieces: string[] = [];
  let current = '';

  for (const char of chars(word)) {
    if (current.length > 0 && !fits(current + char)) {
      pieces.push(current);
      current = char;
    } else {
      current += char;
    }
  }

  pieces.push(current);

  return pieces;
};

export type WrapOptions = {
  fontSize: number;
  fontWeight?: number;
  lineWidths: readonly number[];
  measure: Measure;
};

// Greedy word wrap. Returns every line, even beyond the number of rows.
export const wrapText = (
  text: string,
  { fontSize, fontWeight = 400, lineWidths, measure }: WrapOptions,
): string[] => {
  const words = text
    .trim()
    .split(WHITESPACE)
    .filter((word) => word.length > 0);
  const lines: string[] = [];
  let current = '';

  const fitsLine = (candidate: string) =>
    measure(candidate, fontSize, fontWeight) <=
    widthAt(lineWidths, lines.length);

  for (const word of words) {
    const candidate = current.length > 0 ? `${current} ${word}` : word;

    if (fitsLine(candidate)) {
      current = candidate;
    } else {
      if (current.length > 0) lines.push(current);

      const pieces = fitsLine(word) ? [word] : breakWord(word, fitsLine);

      lines.push(...pieces.slice(0, -1));
      current = pieces.at(-1) ?? '';
    }
  }

  if (current.length > 0) lines.push(current);

  return lines;
};

// Wraps into at most maxLines, shrinking the font step by step down to the
// minimum. Text is never cut silently: an overflow is reported to the caller.
export const fitText =
  ({
    fontSize,
    fontWeight = 400,
    lineWidths,
    maxLines,
    measure,
    minFontSize,
    step = 0.5,
  }: FitOptions): ((text: string) => FitResult) =>
  (text) => {
    if (text.trim().length === 0) {
      return { fontSize, lines: [], overflow: false };
    }

    for (let size = fontSize; size >= minFontSize - 1e-9; size -= step) {
      const wrapped = wrapText(text, {
        fontSize: size,
        fontWeight,
        lineWidths,
        measure,
      });

      if (wrapped.length <= maxLines) {
        return { fontSize: size, lines: wrapped, overflow: false };
      }
    }

    const lines = wrapText(text, {
      fontSize: minFontSize,
      fontWeight,
      lineWidths,
      measure,
    });

    return {
      fontSize: minFontSize,
      lines: lines.slice(0, maxLines),
      overflow: true,
    };
  };
