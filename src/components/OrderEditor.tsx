import {
  ChevronDownIcon,
  RotateCcwIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { Fragment } from 'react';

import type { KtbFieldId, KtbOrder } from '@/lib/forms/ktb-order';

import { CreditCalculator } from '@/components/CreditCalculator';
import { PurposeCodeCombobox } from '@/components/PurposeCodeCombobox';
import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import {
  Checkbox,
  Field,
  Input,
  Select,
  Textarea,
} from '@/components/ui/field';
import { describedBy, fieldId, hintId } from '@/lib/field-ids';
import {
  type EditorControl,
  type EditorField,
  editorLabel,
  type EditorSection,
  PAYMENT_SYSTEMS,
  visibleEditorSections,
} from '@/lib/forms/ktb-fields';
import { format, t } from '@/lib/i18n';
import {
  budgetUserLabel,
  type CreditPrice,
  presetsData,
  revenueCodeLabel,
} from '@/lib/presets';
import { cn } from '@/lib/utils';
import {
  DESCRIPTION_MAX_LENGTH,
  descriptionLength,
  formatFormDate,
  stripSeparators,
  today,
} from '@/lib/validation';

type OrderEditorProps = {
  advanced: boolean;
  // Advanced mode is forced on (blank КТБ), so the switch is hidden.
  advancedForced: boolean;
  amountHint: null | string;
  base: KtbOrder;
  // Price per credit for the participation calculator, or null to hide it.
  creditPrices: null | readonly CreditPrice[];
  onAdvancedChange: (advanced: boolean) => void;
  onChange: (id: KtbFieldId, value: string) => void;
  onClearPayer: () => void;
  onRememberChange: (remember: boolean) => void;
  onReset: () => void;
  order: KtbOrder;
  remember: boolean;
  suggestedPurposeCode: null | string;
  warnings: ReadonlyMap<KtbFieldId, readonly string[]>;
};

const OTHER = '__other__';
const NO_WARNINGS: readonly string[] = [];

const labelFor = editorLabel;

const budgetOptions = Object.entries(presetsData.budgetUserAccounts);
const revenueOptions = Object.entries(presetsData.revenueCodes);

type ControlProps = {
  field: EditorField;
  hasHint: boolean;
  onChange: (value: string) => void;
  value: string;
  warned: boolean;
};

const commonProps = ({ field, hasHint, warned }: ControlProps) => ({
  'aria-describedby': describedBy(field.id, hasHint, warned),
  'aria-invalid': warned || undefined,
  autoComplete: field.autoComplete,
  id: fieldId(field.id),
  inputMode: field.inputMode,
  maxLength: field.maxLength,
  name: field.id,
  spellCheck: false,
});

// A select of known values beside a free-entry input.
const PickOrType = ({
  options,
  otherLabel,
  pickLabel,
  props,
}: {
  options: Array<[value: string, label: string]>;
  otherLabel: string;
  pickLabel: string;
  props: ControlProps;
}) => {
  const digits = stripSeparators(props.value);
  const known = options.some(([value]) => value === digits);

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Select
        aria-label={pickLabel}
        onChange={(event) => {
          if (event.target.value !== OTHER) props.onChange(event.target.value);
        }}
        value={known ? digits : OTHER}
      >
        {options.map(([value, label]) => (
          <option
            key={value}
            value={value}
          >
            {label}
          </option>
        ))}
        <option value={OTHER}>{otherLabel}</option>
      </Select>
      <Input
        {...commonProps(props)}
        className="font-mono tabular-nums"
        onChange={(event) => {
          props.onChange(event.target.value);
        }}
        value={props.value}
      />
    </div>
  );
};

// An input joined to a fixed MK07 or MKD label. The focus ring goes around
// the whole group, so it does not cut across the label.
const GROUP_CLASS =
  'flex items-stretch rounded-md ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2';
const GROUPED_INPUT_CLASS =
  'font-mono tabular-nums focus-visible:ring-0 focus-visible:ring-offset-0';

const Control = (
  props: ControlProps & { suggestedPurposeCode: null | string },
) => {
  const { field, onChange, value } = props;
  const change = (next: string) => {
    onChange(next);
  };

  switch (field.control) {
    case 'account':
      return (
        <div className={GROUP_CLASS}>
          <span
            aria-hidden="true"
            className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 font-mono text-sm font-semibold"
          >
            MK07
          </span>
          <Input
            {...commonProps(props)}
            className={cn(GROUPED_INPUT_CLASS, 'rounded-l-none')}
            onChange={(event) => {
              change(event.target.value);
            }}
            value={value}
          />
        </div>
      );
    case 'amount':
      return (
        <div className={GROUP_CLASS}>
          <Input
            {...commonProps(props)}
            className={cn(GROUPED_INPUT_CLASS, 'rounded-r-none text-right')}
            onChange={(event) => {
              change(event.target.value);
            }}
            placeholder="750,00"
            value={value}
          />
          <span
            aria-hidden="true"
            className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-muted px-3 font-mono text-sm font-semibold"
          >
            MKD
          </span>
        </div>
      );
    case 'budgetUser':
      return (
        <PickOrType
          options={budgetOptions.map(([key, account]) => [
            account.number,
            `${budgetUserLabel(key)} (${account.number})`,
          ])}
          otherLabel={t.editor.budgetUserOther}
          pickLabel={t.editor.budgetUserPick}
          props={props}
        />
      );
    case 'date':
      return (
        <div className="flex gap-2">
          <Input
            {...commonProps(props)}
            className="font-mono tabular-nums"
            onChange={(event) => {
              change(event.target.value);
            }}
            placeholder="ДДММГГГГ"
            value={value}
          />
          <Button
            aria-label={format(t.editor.todayFor, {
              label: labelFor(field.id),
            })}
            onClick={() => {
              change(formatFormDate(today()));
            }}
            type="button"
            variant="outline"
          >
            {t.editor.today}
          </Button>
        </div>
      );
    case 'description':
      return (
        <Textarea
          {...commonProps(props)}
          onChange={(event) => {
            change(event.target.value);
          }}
          rows={3}
          spellCheck
          value={value}
        />
      );
    case 'digits':
      return (
        <Input
          {...commonProps(props)}
          className="font-mono tabular-nums"
          onChange={(event) => {
            change(event.target.value);
          }}
          value={value}
        />
      );
    case 'paymentSystem':
      return (
        <Select
          {...commonProps(props)}
          onChange={(event) => {
            change(event.target.value);
          }}
          value={value}
        >
          <option value="">{t.editor.paymentSystemBank}</option>
          {PAYMENT_SYSTEMS.map((system) => (
            <option
              key={system}
              value={system}
            >
              {system}
            </option>
          ))}
        </Select>
      );
    case 'purposeCode':
      return (
        <div className="flex gap-2">
          <PurposeCodeCombobox
            {...commonProps(props)}
            className="w-32"
            onValueChange={change}
            value={value}
          />
          {value.length > 0 ? (
            <Button
              onClick={() => {
                change('');
              }}
              type="button"
              variant="outline"
            >
              {t.editor.clearPurposeCode}
            </Button>
          ) : null}
        </div>
      );
    case 'revenueCode':
      return (
        <PickOrType
          options={revenueOptions.map(([code]) => [
            code,
            `${code}: ${revenueCodeLabel(code)}`,
          ])}
          otherLabel={t.editor.revenueCodeOther}
          pickLabel={t.editor.revenueCodePick}
          props={props}
        />
      );
    case 'text':
      return (
        <Input
          {...commonProps(props)}
          onChange={(event) => {
            change(event.target.value);
          }}
          spellCheck={field.id === 'payerName' ? false : undefined}
          value={value}
        />
      );
    default:
      return null;
  }
};

type HintContext = {
  amountHint: null | string;
  order: KtbOrder;
  suggested: null | string;
};

const CONTROL_HINTS: Partial<
  Record<EditorControl, (context: HintContext) => string>
> = {
  amount: ({ amountHint }) => amountHint ?? '',
  description: ({ order }) =>
    format(t.editor.descriptionCounter, {
      count: descriptionLength(order.description),
      max: DESCRIPTION_MAX_LENGTH,
    }),
  purposeCode: ({ suggested }) =>
    suggested === null
      ? t.editor.purposeCodeHintEmpty
      : format(t.editor.purposeCodeHint, { code: suggested }),
};

// The hint under a control, or '' for none.
const fieldHint = (field: EditorField, context: HintContext): string =>
  CONTROL_HINTS[field.control]?.(context) ?? field.hint ?? '';

const SectionBody = ({
  props,
  section,
}: {
  props: OrderEditorProps;
  section: EditorSection;
}) => (
  <div className="grid gap-4">
    {section.hint ? (
      <p className="text-sm text-muted-foreground">{section.hint}</p>
    ) : null}
    {section.fields.map((field) => {
      const hint = fieldHint(field, {
        amountHint: props.amountHint,
        order: props.order,
        suggested: props.suggestedPurposeCode,
      });
      const warnings = props.warnings.get(field.id) ?? NO_WARNINGS;

      return (
        <Fragment key={field.id}>
          {field.id === 'amount' && props.creditPrices ? (
            <CreditCalculator
              amount={props.order.amount}
              onAmount={(amount) => {
                props.onChange('amount', amount);
              }}
              prices={props.creditPrices}
            />
          ) : null}
          <Field
            hint={hint.length > 0 ? hint : undefined}
            id={field.id}
            label={labelFor(field.id)}
            warnings={warnings}
          >
            <Control
              field={field}
              hasHint={hint.length > 0}
              onChange={(value) => {
                props.onChange(field.id, value);
              }}
              suggestedPurposeCode={props.suggestedPurposeCode}
              value={props.order[field.id]}
              warned={warnings.length > 0}
            />
          </Field>
        </Fragment>
      );
    })}
  </div>
);

const hasWarnings = (
  section: EditorSection,
  warnings: ReadonlyMap<KtbFieldId, readonly string[]>,
) => section.fields.some((field) => (warnings.get(field.id)?.length ?? 0) > 0);

export const OrderEditor = (props: OrderEditorProps) => (
  <Panel aria-labelledby="editor-title">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <PanelTitle id="editor-title">{t.editor.title}</PanelTitle>
      {props.advancedForced ? null : (
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
          <Checkbox
            aria-describedby={hintId('advanced')}
            checked={props.advanced}
            data-testid="advanced-toggle"
            onChange={(event) => {
              props.onAdvancedChange(event.target.checked);
            }}
            role="switch"
          />
          {t.editor.advanced}
        </label>
      )}
    </div>
    {props.advancedForced ? null : (
      <p
        className="mb-4 text-sm text-muted-foreground"
        id={hintId('advanced')}
      >
        {t.editor.advancedHint}
      </p>
    )}
    <div className="grid gap-6">
      {visibleEditorSections(props.advanced, props.base).map((section) =>
        section.collapsible ? (
          <details
            className="group rounded-lg border"
            data-section={section.id}
            key={section.id}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-4 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                {section.title}
                {hasWarnings(section, props.warnings) ? (
                  <TriangleAlertIcon
                    aria-label={t.validation.sectionHasWarnings}
                    className="size-4 text-warning"
                    role="img"
                  />
                ) : null}
              </span>
              <ChevronDownIcon
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="border-t px-4 py-4">
              <SectionBody
                props={props}
                section={section}
              />
            </div>
          </details>
        ) : (
          <fieldset
            className="grid gap-4"
            data-section={section.id}
            key={section.id}
          >
            <legend className="mb-3 text-sm font-semibold">
              {section.title}
            </legend>
            <SectionBody
              props={props}
              section={section}
            />
            {section.id === 'payer' ? (
              <div className="grid gap-2 rounded-lg bg-muted/60 p-3">
                <div className="flex items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                    <Checkbox
                      aria-describedby={hintId('remember')}
                      checked={props.remember}
                      onChange={(event) => {
                        props.onRememberChange(event.target.checked);
                      }}
                    />
                    {t.editor.rememberLabel}
                  </label>
                  {/* Always rendered, so ticking the box does not change the height. */}
                  <Button
                    aria-hidden={!props.remember}
                    className={cn('shrink-0', !props.remember && 'invisible')}
                    disabled={!props.remember}
                    onClick={props.onClearPayer}
                    size="sm"
                    tabIndex={props.remember ? undefined : -1}
                    type="button"
                    variant="outline"
                  >
                    {t.editor.rememberDelete}
                  </Button>
                </div>
                <p
                  className="text-xs text-muted-foreground"
                  id={hintId('remember')}
                >
                  {t.editor.rememberHint}
                </p>
              </div>
            ) : null}
          </fieldset>
        ),
      )}
    </div>
    {props.advanced ? (
      <div className="mt-6 border-t pt-4">
        <Button
          onClick={props.onReset}
          size="sm"
          type="button"
          variant="outline"
        >
          <RotateCcwIcon
            aria-hidden="true"
            className="size-3.5"
          />
          {t.editor.resetPreset}
        </Button>
      </div>
    ) : null}
  </Panel>
);
