import { fieldId } from '@/lib/field-ids';

// Focuses an editor field, opening its collapsed section first. Returns false
// when the field is not rendered (hidden in simple mode).
// A field filled in by a control above the form, when the field is hidden.
const STAND_INS: Record<string, string> = { collectionAccount: 'municipality' };

export const focusField = (id: string): boolean => {
  const standIn = STAND_INS[id];
  const element =
    document.querySelector<HTMLElement>(`#${fieldId(id)}`) ??
    (standIn === undefined
      ? null
      : document.querySelector<HTMLElement>(`#${fieldId(standIn)}`));

  if (!element) return false;
  const details = element.closest('details');

  if (details && !details.open) details.open = true;
  element.focus();
  element.scrollIntoView({ block: 'center' });

  return true;
};
