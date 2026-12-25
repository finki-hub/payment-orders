import type { CreditChoice } from '@/lib/credits';
import type { KtbFieldId, KtbOrder } from '@/lib/forms/ktb-order';
import type { Preset } from '@/lib/presets';

import { CreditCalculator } from '@/components/CreditCalculator';
import { MunicipalityPicker } from '@/components/MunicipalityPicker';
import { PresetVariants } from '@/components/PresetVariants';

type AmountToolsProps = {
  choiceId: null | string;
  creditChoice: CreditChoice;
  onChange: (id: KtbFieldId, value: string) => void;
  onChoice: (choiceId: string) => void;
  onCreditChoice: (choice: CreditChoice) => void;
  order: KtbOrder;
  preset: Preset | undefined;
};

// What sits above the amount: the participation calculator, a preset's
// variants and count, the payer's municipality, or nothing.
export const AmountTools = ({
  choiceId,
  creditChoice,
  onChange,
  onChoice,
  onCreditChoice,
  order,
  preset,
}: AmountToolsProps) => {
  if (preset?.account === 'municipality') {
    return (
      <MunicipalityPicker
        collectionAccount={order.collectionAccount}
        onCollectionAccount={(value) => {
          onChange('collectionAccount', value);
        }}
      />
    );
  }

  if (preset?.creditCalculator) {
    return (
      <CreditCalculator
        amount={order.amount}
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
        choiceId={choiceId}
        key={preset.id}
        onAmount={(value) => {
          onChange('amount', value);
        }}
        onChoice={onChoice}
        onDescription={(value) => {
          onChange('description', value);
        }}
        preset={preset}
      />
    );
  }

  return null;
};
