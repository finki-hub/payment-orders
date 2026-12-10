import { fieldId } from '@/lib/field-ids';

// Focuses an editor field, opening its collapsed section first. Returns false
// when the field is not rendered (hidden in simple mode).
export const focusField = (id: string): boolean => {
  const element = document.querySelector<HTMLElement>(`#${fieldId(id)}`);

  if (!element) return false;
  const details = element.closest('details');

  if (details && !details.open) details.open = true;
  element.focus();
  element.scrollIntoView({ block: 'center' });

  return true;
};
