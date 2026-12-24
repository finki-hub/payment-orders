import type { CreditChoice } from '@/lib/credits';

import { CreditInputs } from '@/components/CreditInputs';
import { t } from '@/lib/i18n';
import { type Season, shortDeni } from '@/lib/preset-amounts';

type SemesterPlannerProps = {
  choice: CreditChoice;
  onChoice: (choice: CreditChoice) => void;
  onSeason: (season: Season) => void;
  season: Season;
  totalDeni: null | number;
};

const SEASONS: readonly Season[] = ['winter', 'summer'];

// Winter or summer, credits and kind of study: the payments below show what
// each costs, and the total for the semester.
export const SemesterPlanner = ({
  choice,
  onChoice,
  onSeason,
  season,
  totalDeni,
}: SemesterPlannerProps) => (
  <div
    className="grid gap-3 rounded-lg border bg-muted/40 p-3"
    data-testid="semester-planner"
  >
    <p className="text-sm font-semibold">{t.presets.planTitle}</p>
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 max-[359px]:grid-cols-[5.5rem_minmax(0,1fr)]">
      <fieldset className="col-span-2 grid gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">
          {t.presets.season}
        </legend>
        <div className="inline-flex h-10 w-fit rounded-md border bg-background p-1">
          {SEASONS.map((value) => (
            <label
              className="flex cursor-pointer items-center rounded px-3 text-sm font-medium text-muted-foreground transition-colors has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              key={value}
            >
              <input
                checked={season === value}
                className="sr-only"
                name="season"
                onChange={() => {
                  onSeason(value);
                }}
                type="radio"
                value={value}
              />
              {t.presets[value]}
            </label>
          ))}
        </div>
      </fieldset>
      <CreditInputs
        choice={choice}
        idPrefix="plan-"
        onChoice={onChoice}
      />
    </div>
    <p
      aria-live="polite"
      className="text-sm"
      data-testid="semester-total"
    >
      {totalDeni === null ? (
        <span className="text-muted-foreground">{t.presets.totalPending}</span>
      ) : (
        <strong className="font-semibold">
          {`${t.presets.total} ${shortDeni(totalDeni)} ${t.presets.currency}`}
        </strong>
      )}
    </p>
  </div>
);
