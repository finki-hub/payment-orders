import { useState } from 'react';

import type { CreditChoice } from '@/lib/credits';

import { ContinueBar } from '@/components/ContinueBar';
import { SemesterPlanner } from '@/components/SemesterPlanner';
import { Panel } from '@/components/ui/card';
import { t } from '@/lib/i18n';
import {
  type PlanItem,
  type Season,
  semesterPlan,
  shortDeni,
  variantDeni,
} from '@/lib/preset-amounts';
import {
  BLANK_PRESET_ID,
  groupTitle,
  ownerShortLabel,
  type Preset,
  presets,
  presetsData,
  presetTitle,
} from '@/lib/presets';
import { cn } from '@/lib/utils';

type Option = {
  amount?: string;
  detail: string;
  // The amount is a hint (the student types it in), not a sum.
  hint?: boolean;
  id: string;
  muted?: boolean;
  title: string;
};

type PresetPickerProps = {
  creditChoice: CreditChoice;
  onCreditChoice: (choice: CreditChoice) => void;
  onSeason: (season: Season) => void;
  onSelect: (id: string) => void;
  season: Season;
  selectedId: string;
};

const money = (deni: number) => `${shortDeni(deni)} ${t.presets.currency}`;

// The amount a tile shows: a range when the variants differ, or a hint when
// the student types it in.
const amountText = (preset: Preset): string => {
  const amounts = (preset.choices ?? [{ id: '' }])
    .map((choice) =>
      variantDeni(preset, choice.id || null, preset.perItem?.default ?? 0),
    )
    .filter((deni) => deni !== null);
  const low = Math.min(...amounts);
  const high = Math.max(...amounts);

  if (amounts.length === 0) return t.presets.amountHintDefault;

  return low === high ? money(low) : `${shortDeni(low)}–${money(high)}`;
};

const presetOption = (preset: Preset, plan: PlanItem | undefined): Option => {
  const owner = ownerShortLabel(preset.account);

  if (plan === undefined) {
    return {
      amount: amountText(preset),
      detail: owner,
      hint: amountText(preset) === t.presets.amountHintDefault,
      id: preset.id,
      title: presetTitle(preset),
    };
  }

  const amount =
    plan.deni === null ? t.presets.amountHintDefault : money(plan.deni);

  return {
    amount: plan.due ? amount : t.presets.winterOnly,
    detail: owner,
    hint: plan.due && plan.deni === null,
    id: preset.id,
    muted: !plan.due,
    title: presetTitle(preset),
  };
};

const BLANK_OPTION = (): Option => ({
  detail: t.presets.blankDescription,
  id: BLANK_PRESET_ID,
  title: t.presets.blankTitle,
});

const OptionTile = ({
  onSelect,
  option,
  selected,
}: {
  onSelect: (id: string) => void;
  option: Option;
  selected: boolean;
}) => (
  <label
    className={cn(
      'group flex cursor-pointer items-center gap-3 rounded-lg border bg-background px-3 py-2 ring-offset-background transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2',
      option.muted && 'opacity-60 has-[:checked]:opacity-100',
    )}
  >
    <input
      aria-describedby={cn(
        `preset-${option.id}-details`,
        option.amount !== undefined && `preset-${option.id}-amount`,
      )}
      aria-labelledby={`preset-${option.id}-title`}
      checked={selected}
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
        className="text-xs text-muted-foreground"
        id={`preset-${option.id}-details`}
      >
        {option.detail}
      </span>
    </span>
    {option.amount === undefined ? null : (
      <span
        className={cn(
          'shrink-0 text-right text-sm font-medium tabular-nums',
          option.muted && 'text-xs font-normal text-muted-foreground',
          option.hint && 'text-xs font-normal text-muted-foreground',
          'max-w-[40%]',
        )}
        id={`preset-${option.id}-amount`}
      >
        {option.amount}
      </span>
    )}
  </label>
);

// The payments, grouped by what they are for. The semester group carries
// the planner, so each semester payment shows its amount and their total.
const groupOptions = (
  groupId: string,
  plan: ReturnType<typeof semesterPlan>,
) => {
  const options = presets
    .filter((preset) => preset.group === groupId)
    .map((preset) =>
      presetOption(
        preset,
        plan.items.find((item) => item.preset.id === preset.id),
      ),
    );

  if (groupId === 'other') options.push(BLANK_OPTION());

  return options;
};

export const PresetPicker = (props: PresetPickerProps) => {
  const plan = semesterPlan(props.season, props.creditChoice);
  // The bar shows only after a pick here, not for the page's own preset.
  const [picked, setPicked] = useState(false);
  const groups = presetsData.groups.map((group) => ({
    group,
    options: groupOptions(group.id, plan),
  }));
  const selected = groups
    .flatMap((entry) => entry.options)
    .find((option) => option.id === props.selectedId);
  const onSelect = (id: string) => {
    setPicked(true);
    props.onSelect(id);
  };

  return (
    <Panel aria-labelledby="presets-title">
      <h2
        className="mb-3 text-base font-semibold"
        id="presets-title"
      >
        {t.presets.title}
      </h2>
      <div className="grid gap-5">
        {groups.map(({ group, options }) => (
          <fieldset
            className="grid gap-2"
            key={group.id}
          >
            <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {groupTitle(group)}
            </legend>
            {group.id === 'semester' ? (
              <SemesterPlanner
                choice={props.creditChoice}
                onChoice={props.onCreditChoice}
                onSeason={props.onSeason}
                season={props.season}
                totalDeni={plan.totalDeni}
              />
            ) : null}
            <div className="grid gap-1.5">
              {options.map((option) => (
                <OptionTile
                  key={option.id}
                  onSelect={onSelect}
                  option={option}
                  selected={props.selectedId === option.id}
                />
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {picked && selected ? (
        <ContinueBar
          amount={selected.hint ? undefined : selected.amount}
          title={selected.title}
        />
      ) : null}
    </Panel>
  );
};
