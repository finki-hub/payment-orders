import { MinusIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { fieldId } from '@/lib/field-ids';
import { t } from '@/lib/i18n';
import { findChoice, variantValues } from '@/lib/preset-amounts';
import { choiceLabel, perItemLabel, type Preset } from '@/lib/presets';

type PresetVariantsProps = {
  // The variant the page's link names.
  initialChoiceId: null | string;
  onAmount: (amount: string) => void;
  onDescription: (description: string) => void;
  preset: Preset;
};

const MAX_COUNT = 20;

// The variants of a preset (which fee) and how many items, filling in the
// amount and the description. Rendered with key={preset.id}, so it starts
// from the preset's defaults, or the linked variant, each time.
export const PresetVariants = ({
  initialChoiceId,
  onAmount,
  onDescription,
  preset,
}: PresetVariantsProps) => {
  const [choiceId, setChoiceId] = useState(
    () => findChoice(preset, initialChoiceId)?.id ?? null,
  );
  const [count, setCount] = useState(preset.perItem?.default ?? 0);
  const perItem = preset.perItem;

  const apply = (nextChoiceId: null | string, nextCount: number) => {
    const values = variantValues(preset, nextChoiceId, nextCount);

    onAmount(values.amount);
    if (values.description !== undefined) onDescription(values.description);
  };

  const changeCount = (next: number) => {
    const clamped = Math.min(MAX_COUNT, Math.max(0, next));

    setCount(clamped);
    apply(choiceId, clamped);
  };

  return (
    <div
      className="grid gap-3 rounded-lg border p-3"
      data-testid="preset-variants"
    >
      {preset.choices ? (
        <div className="grid gap-1.5">
          <label
            className="text-sm font-medium"
            htmlFor={fieldId('variant')}
          >
            {t.presets.variant}
          </label>
          <Select
            id={fieldId('variant')}
            onChange={(event) => {
              setChoiceId(event.target.value);
              apply(event.target.value, count);
            }}
            value={choiceId ?? ''}
          >
            {preset.choices.map((choice) => (
              <option
                key={choice.id}
                value={choice.id}
              >
                {choiceLabel(preset, choice)}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      {perItem ? (
        <div className="grid gap-1.5">
          <label
            className="text-sm font-medium"
            htmlFor={fieldId('count')}
          >
            {perItemLabel(preset, perItem)}
          </label>
          <div className="flex items-center gap-2">
            <Button
              aria-label={t.presets.decrease}
              disabled={count <= 0}
              onClick={() => {
                changeCount(count - 1);
              }}
              size="icon"
              type="button"
              variant="outline"
            >
              <MinusIcon
                aria-hidden="true"
                className="size-4"
              />
            </Button>
            <Input
              className="w-16 text-center font-mono tabular-nums"
              id={fieldId('count')}
              inputMode="numeric"
              maxLength={2}
              onChange={(event) => {
                const next = Number.parseInt(event.target.value, 10);

                changeCount(Number.isNaN(next) ? 0 : next);
              }}
              value={String(count)}
            />
            <Button
              aria-label={t.presets.increase}
              disabled={count >= MAX_COUNT}
              onClick={() => {
                changeCount(count + 1);
              }}
              size="icon"
              type="button"
              variant="outline"
            >
              <PlusIcon
                aria-hidden="true"
                className="size-4"
              />
            </Button>
            <span className="text-sm whitespace-nowrap text-muted-foreground">
              × {perItem.amount} {t.presets.currency}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
