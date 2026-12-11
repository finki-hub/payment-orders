import { Panel } from '@/components/ui/card';
import { t } from '@/lib/i18n';
import {
  BLANK_PRESET_ID,
  ownerShortLabel,
  presets,
  presetTitle,
} from '@/lib/presets';
import { formatAmountPlain } from '@/lib/validation';

type Option = {
  id: string;
  meta: string;
  title: string;
};

type PresetPickerProps = {
  onSelect: (id: string) => void;
  selectedId: string;
};

const amountText = (amount: null | string): string => {
  const plain = amount === null ? null : formatAmountPlain(amount);

  return plain === null
    ? t.presets.amountHintDefault
    : `${plain} ${t.presets.currency}`;
};

// Built on each render, so the names follow the current language.
const presetOptions = (): Option[] => [
  ...presets.map((preset) => ({
    id: preset.id,
    meta: `${ownerShortLabel(preset.account)}, ${amountText(preset.amount)}`,
    title: presetTitle(preset),
  })),
  {
    id: BLANK_PRESET_ID,
    meta: t.presets.blankDescription,
    title: t.presets.blankTitle,
  },
];

export const PresetPicker = ({ onSelect, selectedId }: PresetPickerProps) => (
  <Panel aria-labelledby="presets-title">
    <fieldset>
      <legend
        className="mb-3 text-base font-semibold"
        id="presets-title"
      >
        {t.presets.title}
      </legend>
      <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {presetOptions().map((option) => (
          <label
            className="group flex cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2 ring-offset-background transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2"
            key={option.id}
          >
            <input
              aria-describedby={`preset-${option.id}-details`}
              aria-labelledby={`preset-${option.id}-title`}
              checked={selectedId === option.id}
              className="sr-only"
              name="preset"
              onChange={() => {
                onSelect(option.id);
              }}
              type="radio"
              value={option.id}
            />
            <span
              aria-hidden="true"
              className="size-4 shrink-0 rounded-full border-2 border-input group-has-[:checked]:border-[5px] group-has-[:checked]:border-primary"
            />
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span
                className="text-sm font-semibold leading-snug"
                id={`preset-${option.id}-title`}
              >
                {option.title}
              </span>
              <span
                className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
                id={`preset-${option.id}-details`}
              >
                {option.meta}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  </Panel>
);
