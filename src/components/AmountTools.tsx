import type { CreditChoice } from '@/lib/credits';
import type { KtbFieldId } from '@/lib/forms/ktb-order';
import type { Preset } from '@/lib/presets';

import { CreditCalculator } from '@/components/CreditCalculator';
import { PresetVariants } from '@/components/PresetVariants';

type AmountToolsProps = {
  amount: string;
  creditChoice: CreditChoice;
  onChange: (id: KtbFieldId, value: string) => void;
  onCreditChoice: (choice: CreditChoice) => void;
  preset: Preset | undefined;
};

// What sits above the amount: the participation calculator, a preset's
// variants and count, or nothing.
export const AmountTools = ({
  amount,
  creditChoice,
  onChange,
  onCreditChoice,
  preset,
}: AmountToolsProps) => {
  if (preset?.creditCalculator) {
    return (
      <CreditCalculator
        amount={amount}
        choice={creditChoice}
        onAmount={(value) => {
          onChange('amount', value);
        }}
        onChoice={onCreditChoice}
      />
    );
  }

  if (preset?.choices || preset?.perItem) {
    return (
      <PresetVariants
        key={preset.id}
        onAmount={(value) => {
          onChange('amount', value);
        }}
        onDescription={(value) => {
          onChange('description', value);
        }}
        preset={preset}
      />
    );
  }

  return null;
};
