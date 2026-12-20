import { InfoIcon } from 'lucide-react';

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
    <div className="flex items-start gap-2">
      <InfoIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
      />
      <div className="grid gap-1">
        <p className="text-sm font-medium">{t.preview.reminder}</p>
        <p className="text-xs text-muted-foreground">{t.print.note}</p>
      </div>
    </div>
  </div>
);
