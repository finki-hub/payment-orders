import {
  type AccountField,
  type AmountField,
  type Box,
  boxMidY,
  boxWidth,
  type CellsField,
  type FormLayout,
  type LayoutField,
  layoutFonts,
  type LayoutFonts,
  type MultilineField,
  type SegmentedField,
  type TextField,
} from '@/lib/forms/layout';
import { renderStyle } from '@/lib/forms/render-style';
import { chars } from '@/lib/text';
import { fitText, type Measure } from '@/lib/text-fit';

// Turns a layout plus field values into positioned text runs. Pure and
// form-agnostic, so it is unit-tested and reused by future layouts.

export type RenderModel = {
  // Fields whose value did not fit, even after shrinking.
  overflow: Set<string>;
  runs: TextRun[];
};

export type RenderOptions = {
  measure: Measure;
  // Grey hints in empty fields that define a placeholder.
  placeholders: boolean;
  values: Readonly<Record<string, string>>;
};

export type TextRun = {
  anchor: 'end' | 'middle' | 'start';
  fieldId: string;
  placeholder?: boolean;
  size: number;
  text: string;
  weight: number;
  x: number;
  y: number;
};

type Context = {
  fonts: LayoutFonts;
  options: RenderOptions;
  overflow: Set<string>;
};

const baseline = (midY: number, size: number) =>
  midY + size * renderStyle.baselineShift;

type CellsSpec = {
  box: Box;
  cells: number;
  fieldId: string;
  size: number;
  text: string;
  weight: number;
};

const cellRuns = ({
  box,
  cells,
  fieldId,
  size,
  text,
  weight,
}: CellsSpec): TextRun[] => {
  const width = boxWidth(box) / cells;

  return chars(text)
    .slice(0, cells)
    .map((char, index) => ({
      anchor: 'middle',
      fieldId,
      size,
      text: char,
      weight,
      x: box[0] + (index + 0.5) * width,
      y: baseline(boxMidY(box), size),
    }));
};

type LinesSpec = {
  fieldId: string;
  lines: string[];
  midY: number;
  placeholder?: boolean;
  size: number;
  weight: number;
  x: number;
};

const linesRuns = ({
  fieldId,
  lines,
  midY,
  placeholder,
  size,
  weight,
  x,
}: LinesSpec): TextRun[] => {
  const lineHeight = size * renderStyle.lineHeight;
  const first = midY - ((lines.length - 1) * lineHeight) / 2;

  return lines.map((text, index) => ({
    anchor: 'start',
    fieldId,
    size,
    text,
    weight,
    x,
    y: baseline(first + index * lineHeight, size),
    ...(placeholder === true && { placeholder }),
  }));
};

const accountRuns = (
  field: AccountField,
  value: string,
  { fonts, overflow }: Context,
): TextRun[] => {
  if (chars(value).length > field.digits.cells) overflow.add(field.id);

  return [
    ...cellRuns({
      ...field.prefix,
      fieldId: field.id,
      size: fonts.prefix.size,
      weight: fonts.prefix.weight,
    }),
    ...cellRuns({
      ...field.digits,
      fieldId: field.id,
      size: fonts.cell.size,
      text: value,
      weight: fonts.cell.weight,
    }),
  ];
};

const amountRuns = (
  field: AmountField,
  value: string,
  { fonts, options, overflow }: Context,
): TextRun[] => {
  const currency: TextRun = {
    anchor: 'middle',
    fieldId: field.id,
    size: fonts.prefix.size,
    text: field.currency.text,
    weight: fonts.prefix.weight,
    x: (field.currency.box[0] + field.currency.box[2]) / 2,
    y: baseline(boxMidY(field.currency.box), fonts.prefix.size),
  };

  if (value.length === 0) return [currency];

  const weight = field.bold === true ? 700 : fonts.value.weight;
  const fit = fitText({
    fontSize: renderStyle.amountSize,
    fontWeight: weight,
    lineWidths: [boxWidth(field.box) - field.padRight - renderStyle.textPadX],
    maxLines: 1,
    measure: options.measure,
    minFontSize: renderStyle.minValueSize,
  })(value);

  if (fit.overflow) overflow.add(field.id);

  return [
    currency,
    {
      anchor: 'end',
      fieldId: field.id,
      size: fit.fontSize,
      text: value,
      weight,
      x: field.box[2] - field.padRight,
      y: baseline(boxMidY(field.box), fit.fontSize),
    },
  ];
};

const cellsFieldRuns = (
  field: CellsField,
  value: string,
  { fonts, overflow }: Context,
): TextRun[] => {
  if (chars(value).length > field.cells) overflow.add(field.id);

  return cellRuns({
    box: field.box,
    cells: field.cells,
    fieldId: field.id,
    size: fonts.cell.size,
    text: value,
    weight: field.bold === true ? 700 : fonts.cell.weight,
  });
};

const multilineRuns = (
  field: MultilineField,
  value: string,
  { fonts, options, overflow }: Context,
): TextRun[] => {
  const fit = fitText({
    fontSize: fonts.value.size,
    fontWeight: fonts.value.weight,
    lineWidths: field.rows.map((row) => boxWidth(row) - 2 * field.padX),
    maxLines: field.rows.length,
    measure: options.measure,
    minFontSize: renderStyle.minValueSize,
    step: renderStyle.shrinkStep,
  })(value);

  if (fit.overflow) overflow.add(field.id);

  return fit.lines.slice(0, field.rows.length).map((text, index) => {
    const row = field.rows[index] ?? field.rows[0] ?? [0, 0, 0, 0];

    return {
      anchor: 'start',
      fieldId: field.id,
      size: fit.fontSize,
      text,
      weight: fonts.value.weight,
      x: row[0] + field.padX,
      y: baseline(boxMidY(row), fit.fontSize),
    };
  });
};

const segmentedRuns = (
  field: SegmentedField,
  value: string,
  { fonts, overflow }: Context,
): TextRun[] => {
  const all = chars(value);
  const capacity = field.segments.reduce(
    (sum, segment) => sum + segment.digits,
    0,
  );

  if (all.length > capacity) overflow.add(field.id);

  let offset = 0;

  return field.segments.flatMap((segment) => {
    const part = all.slice(offset, offset + segment.digits).join('');

    offset += segment.digits;

    return part.length > 0
      ? linesRuns({
          fieldId: field.id,
          lines: [part],
          midY: boxMidY(segment.box),
          size: fonts.cell.size,
          weight: fonts.cell.weight,
          x: segment.box[0] + renderStyle.textPadX,
        })
      : [];
  });
};

const textRuns = (
  field: TextField,
  value: string,
  { fonts, options, overflow }: Context,
): TextRun[] => {
  const midY = boxMidY(field.box);

  if (value.length === 0) {
    return options.placeholders && field.placeholder !== undefined
      ? linesRuns({
          fieldId: field.id,
          lines: [field.placeholder],
          midY,
          placeholder: true,
          size: fonts.value.size,
          weight: fonts.value.weight,
          x: field.box[0] + renderStyle.textPadX,
        })
      : [];
  }

  const wide = field.letterSpacing === 'wide';
  const text = wide ? chars(value).join(' ') : value;
  const padX = wide ? renderStyle.widePadX : renderStyle.textPadX;
  const font = wide ? fonts.cell : fonts.value;
  const fit = fitText({
    fontSize: font.size,
    fontWeight: font.weight,
    lineWidths: [boxWidth(field.box) - 2 * padX],
    maxLines: wide ? 1 : (field.maxLines ?? 1),
    measure: options.measure,
    minFontSize: renderStyle.minValueSize,
    step: renderStyle.shrinkStep,
  })(text);

  if (fit.overflow) overflow.add(field.id);

  return linesRuns({
    fieldId: field.id,
    // Wide digits are never wrapped: an overflow is reported instead.
    lines: wide ? [text] : fit.lines,
    midY,
    size: fit.fontSize,
    weight: font.weight,
    x: field.box[0] + padX,
  });
};

const fieldRuns = (
  field: LayoutField,
  value: string,
  context: Context,
): TextRun[] => {
  switch (field.kind) {
    case 'account':
      return accountRuns(field, value, context);
    case 'amount':
      return amountRuns(field, value, context);
    case 'blank':
      return [];
    case 'cells':
      return cellsFieldRuns(field, value, context);
    case 'multiline':
      return multilineRuns(field, value, context);
    case 'segmented':
      return segmentedRuns(field, value, context);
    case 'text':
      return textRuns(field, value, context);
    default:
      return [];
  }
};

export const buildRenderModel = (
  layout: FormLayout,
  options: RenderOptions,
): RenderModel => {
  const context: Context = {
    fonts: layoutFonts(layout),
    options,
    overflow: new Set(),
  };
  const runs = layout.fields.flatMap((field) =>
    fieldRuns(field, options.values[field.id] ?? '', context),
  );

  return { overflow: context.overflow, runs };
};
