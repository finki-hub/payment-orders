import { PrinterIcon } from 'lucide-react';

import type { FieldWarning } from '@/lib/forms/ktb-warnings';
import type { PrintLayout } from '@/lib/print';

import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/field';
import { ValidationSummary } from '@/components/ValidationSummary';
import { t } from '@/lib/i18n';

type PrintPanelProps = {
  advanced: boolean;
  layout: PrintLayout;
  onLayoutChange: (layout: PrintLayout) => void;
  onPrint: () => void;
  onRevealField: (id: string) => void;
  onWithGuidesChange: (value: boolean) => void;
  onWithHeadingChange: (value: boolean) => void;
  warnings: readonly FieldWarning[];
  withGuides: boolean;
  withHeading: boolean;
};

const LAYOUTS: Array<{ id: PrintLayout; label: string }> = [
  { id: 'single', label: t.print.layoutSingle },
  { id: 'double', label: t.print.layoutDouble },
];

export const PrintPanel = (props: PrintPanelProps) => (
  <Panel
    aria-labelledby="print-title"
    className="grid gap-4"
  >
    <PanelTitle id="print-title">{t.print.title}</PanelTitle>
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{t.print.layout}</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {LAYOUTS.map((option) => (
          <label
            className="cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors has-[:checked]:bg-background has-[:checked]:text-foreground has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            key={option.id}
          >
            <input
              checked={props.layout === option.id}
              className="sr-only"
              name="print-layout"
              onChange={() => {
                props.onLayoutChange(option.id);
              }}
              type="radio"
              value={option.id}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
    {props.advanced ? (
      <div className="grid gap-2">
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
    <ValidationSummary
      onReveal={props.onRevealField}
      warnings={props.warnings}
    />
    <div className="grid gap-2">
      <Button
        className="w-full sm:w-fit"
        onClick={props.onPrint}
        size="lg"
        type="button"
      >
        <PrinterIcon
          aria-hidden="true"
          className="size-4"
        />
        {t.print.button}
      </Button>
      <p className="text-xs text-muted-foreground">{t.print.note}</p>
    </div>
  </Panel>
);
