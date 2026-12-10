import type { FieldWarning } from '@/lib/forms/ktb-warnings';

import { Checkbox } from '@/components/ui/field';
import { ValidationSummary } from '@/components/ValidationSummary';
import { t } from '@/lib/i18n';

type PrintOptionsProps = {
  advanced: boolean;
  onRevealField: (id: string) => void;
  onWithGuidesChange: (value: boolean) => void;
  onWithHeadingChange: (value: boolean) => void;
  warnings: readonly FieldWarning[];
  withGuides: boolean;
  withHeading: boolean;
};

// What sits under the preview: warnings to check before printing, the print
// options (advanced mode only) and the note on what the printout is.
export const PrintOptions = (props: PrintOptionsProps) => (
  <div className="grid gap-3">
    <ValidationSummary
      onReveal={props.onRevealField}
      warnings={props.warnings}
    />
    {props.advanced ? (
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <Checkbox
            checked={props.withHeading}
            onChange={(event) => {
              props.onWithHeadingChange(event.target.checked);
            }}
          />
          {t.print.withHeading}
        </label>
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <Checkbox
            aria-describedby="with-guides-hint"
            checked={props.withGuides}
            className="mt-0.5"
            onChange={(event) => {
              props.onWithGuidesChange(event.target.checked);
            }}
          />
          <span>
            {t.print.withGuides}
            <span
              className="block text-xs text-muted-foreground"
              id="with-guides-hint"
            >
              {t.print.withGuidesHint}
            </span>
          </span>
        </label>
      </div>
    ) : null}
    <p className="text-xs text-muted-foreground">{t.print.note}</p>
  </div>
);
