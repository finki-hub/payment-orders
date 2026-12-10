import layoutJson from '@/data/ktb-layout.json';
import {
  type AccountField,
  type AmountField,
  type CellsField,
  type FormLayout,
  type LayoutField,
  layoutFonts,
  type MultilineField,
  type SegmentedField,
  type TextField,
} from '@/lib/forms/layout';

// The JSON is the source of truth for the drawing; this module only types it.
export const ktbLayout = layoutJson as unknown as FormLayout;

type FieldByKind = {
  account: AccountField;
  amount: AmountField;
  cells: CellsField;
  multiline: MultilineField;
  segmented: SegmentedField;
  text: TextField;
};

export const findField = <K extends keyof FieldByKind>(
  layout: FormLayout,
  id: string,
  kind: K,
): FieldByKind[K] => {
  const field = layout.fields.find((candidate) => candidate.id === id);

  if (field?.kind !== kind) {
    throw new Error(`Layout field ${id} is missing or not ${kind}`);
  }

  return field as FieldByKind[K];
};

export const fieldLabel = (layout: FormLayout, id: string): string => {
  const field: LayoutField | undefined = layout.fields.find(
    (candidate) => candidate.id === id,
  );

  return field?.label ?? id;
};

// Sizes from the layout's typography block, in canvas units.
export const ktbFonts = layoutFonts(ktbLayout);
