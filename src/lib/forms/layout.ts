// Types for a payment-order layout file (docs/spec/*-layout.json). The renderer
// is driven entirely by these, so a new form means a new layout file.

export type AccountField = FieldBase & {
  digits: { box: Box; cells: number };
  kind: 'account';
  prefix: { box: Box; cells: number; text: string };
};
export type AmountField = FieldBase & {
  align: 'right';
  bold?: boolean;
  box: Box;
  currency: { box: Box; text: string };
  kind: 'amount';
  padRight: number;
};

export type BlankField = FieldBase & {
  box: Box;
  kind: 'blank';
};

export type Box = readonly [x0: number, y0: number, x1: number, y1: number];

export type CellsField = FieldBase & {
  bold?: boolean;
  box: Box;
  cells: number;
  kind: 'cells';
};

export type FontSpec = { size: number; weight: number };

export type FormLayout = {
  canvas: { height: number; width: number };
  fields: LayoutField[];
  form: string;
  static: StaticElement[];
  templateNumber: number;
  typography: Record<string, string>;
};

export type LayoutField =
  | AccountField
  | AmountField
  | BlankField
  | CellsField
  | MultilineField
  | SegmentedField
  | TextField;

export type MultilineField = FieldBase & {
  kind: 'multiline';
  maxChars: number;
  padX: number;
  rowFrames: Box[];
  rows: Box[];
};

export type Point = readonly [x: number, baselineY: number];

export type SegmentedField = FieldBase & {
  kind: 'segmented';
  segments: Array<{ box: Box; digits: number }>;
};

export type StaticElement = StaticRect | StaticText;

export type StaticRect = {
  bold?: boolean;
  box: Box;
  centerX?: number;
  color?: string;
  dashed?: boolean;
  id: string;
  kind: 'rect';
  lineBaselines?: number[];
  lines?: string[];
  stroke?: number;
  text?: string;
  textAt?: Point;
  textSize?: number;
};

export type StaticText = {
  align?: 'left' | 'right';
  at: Point;
  bold?: boolean;
  id: string;
  kind: 'text';
  size?: number;
  text: string;
};

export type TextField = FieldBase & {
  box: Box;
  format?: string;
  kind: 'text';
  letterSpacing?: 'wide';
  maxLines?: number;
  placeholder?: string;
};

type FieldBase = {
  id: string;
  label: null | string;
  labelAt?: Point;
};

const FONT_SPEC = /(?<weight>\d{3}),\s*~?(?<size>\d+(?:\.\d+)?)px/u;

// Reads "Inter 600, ~14px (canvas units)" into { weight: 600, size: 14 }.
export const parseFontSpec = (spec: string | undefined): FontSpec | null => {
  const match = spec === undefined ? null : FONT_SPEC.exec(spec);

  const groups = match?.groups;

  return groups
    ? { size: Number(groups['size']), weight: Number(groups['weight']) }
    : null;
};

export const boxWidth = (box: Box): number => box[2] - box[0];
export const boxHeight = (box: Box): number => box[3] - box[1];
export const boxMidY = (box: Box): number => (box[1] + box[3]) / 2;

export type LayoutFonts = Record<
  'cell' | 'label' | 'prefix' | 'title' | 'value',
  FontSpec
>;

const DEFAULT_FONTS: LayoutFonts = {
  cell: { size: 21, weight: 400 },
  label: { size: 14, weight: 600 },
  prefix: { size: 24, weight: 700 },
  title: { size: 20, weight: 700 },
  value: { size: 18, weight: 400 },
};

// Font sizes and weights from a layout's typography block, in canvas units.
export const layoutFonts = (layout: FormLayout): LayoutFonts => {
  const read = (key: keyof LayoutFonts) =>
    parseFontSpec(layout.typography[`${key}Font`]) ?? DEFAULT_FONTS[key];

  return {
    cell: read('cell'),
    label: read('label'),
    prefix: read('prefix'),
    title: read('title'),
    value: read('value'),
  };
};
