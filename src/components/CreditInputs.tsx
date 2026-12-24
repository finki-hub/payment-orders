import type { CreditChoice } from '@/lib/credits';

import { Input, Select } from '@/components/ui/field';
import { fieldId } from '@/lib/field-ids';
import { t } from '@/lib/i18n';
import { creditPriceLabel, presetsData } from '@/lib/presets';

type CreditInputsProps = {
  choice: CreditChoice;
  // Keeps the ids of the planner's copy apart from the editor's.
  idPrefix?: string;
  onChoice: (choice: CreditChoice) => void;
};

// Number of credits and kind of study.
export const CreditInputs = ({
  choice,
  idPrefix = '',
  onChoice,
}: CreditInputsProps) => (
  <>
    <div className="grid content-end gap-1.5">
      <label
        className="text-sm font-medium"
        htmlFor={fieldId(`${idPrefix}credits`)}
      >
        {t.editor.credits}
      </label>
      <Input
        className="font-mono tabular-nums"
        id={fieldId(`${idPrefix}credits`)}
        inputMode="numeric"
        maxLength={3}
        onChange={(event) => {
          onChoice({ ...choice, credits: event.target.value });
        }}
        placeholder="30"
        value={choice.credits}
      />
    </div>
    <div className="grid content-end gap-1.5">
      <label
        className="text-sm font-medium"
        htmlFor={fieldId(`${idPrefix}quota`)}
      >
        {t.editor.creditsQuota}
      </label>
      <Select
        id={fieldId(`${idPrefix}quota`)}
        onChange={(event) => {
          onChoice({ ...choice, quotaId: event.target.value });
        }}
        value={choice.quotaId}
      >
        {presetsData.creditPrices.map((entry) => (
          <option
            key={entry.id}
            value={entry.id}
          >
            {creditPriceLabel(entry)}
          </option>
        ))}
      </Select>
    </div>
  </>
);
