import { TriangleAlertIcon } from 'lucide-react';

import type { FieldWarning } from '@/lib/forms/ktb-warnings';

import { fieldId } from '@/lib/field-ids';
import { t } from '@/lib/i18n';

type ValidationSummaryProps = { warnings: readonly FieldWarning[] };

const focusField = (id: string) => {
  const element = document.querySelector<HTMLElement>(`#${fieldId(id)}`);

  if (!element) return;
  const details = element.closest('details');

  if (details && !details.open) details.open = true;
  element.focus();
  element.scrollIntoView({ block: 'center' });
};

export const ValidationSummary = ({ warnings }: ValidationSummaryProps) => {
  if (warnings.length === 0) return null;

  return (
    <div
      className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm"
      id="validation-summary"
    >
      <p className="flex items-center gap-2 font-semibold text-warning">
        <TriangleAlertIcon
          aria-hidden="true"
          className="size-4 shrink-0"
        />
        {t.validation.summary}
      </p>
      <ul className="mt-2 grid gap-1 pl-6">
        {warnings.map((warning) => (
          <li
            className="list-disc"
            key={`${warning.field}-${warning.message}`}
          >
            <button
              className="text-left underline decoration-dotted underline-offset-2 hover:decoration-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              onClick={() => {
                focusField(warning.field);
              }}
              type="button"
            >
              {warning.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
