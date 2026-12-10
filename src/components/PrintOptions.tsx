import type { FieldWarning } from '@/lib/forms/ktb-warnings';

import { ValidationSummary } from '@/components/ValidationSummary';
import { t } from '@/lib/i18n';

type PrintOptionsProps = {
  onRevealField: (id: string) => void;
  warnings: readonly FieldWarning[];
};

// What sits under the preview: warnings to check and a note on the printout.
export const PrintOptions = (props: PrintOptionsProps) => (
  <div className="grid gap-3">
    <ValidationSummary
      onReveal={props.onRevealField}
      warnings={props.warnings}
    />
    <p className="text-xs text-muted-foreground">{t.print.note}</p>
  </div>
);
