import { useState } from 'react';

import {
  type CreditChoice,
  readCreditChoice,
  writeCreditChoice,
} from '@/lib/credits';
import { currentSeason } from '@/lib/preset-amounts';
import { presetsData } from '@/lib/presets';

const initialChoice = (): CreditChoice => {
  const saved = readCreditChoice();
  const known = presetsData.creditPrices.some(
    (entry) => entry.id === saved?.quotaId,
  );

  return {
    credits: saved?.credits ?? '',
    quotaId: known
      ? (saved?.quotaId ?? '')
      : (presetsData.creditPrices[0]?.id ?? ''),
  };
};

// The credits and kind of study, shared by the semester planner and the
// participation calculator and kept on the device.
export const useCreditChoice = () => {
  const [choice, setChoice] = useState(initialChoice);

  const changeChoice = (next: CreditChoice) => {
    setChoice(next);
    writeCreditChoice(next);
  };

  return [choice, changeChoice] as const;
};

// The semester planner's inputs: the season and the credit choice.
export const usePlanner = () => {
  const [creditChoice, onCreditChoice] = useCreditChoice();
  const [season, onSeason] = useState(currentSeason);

  return { creditChoice, onCreditChoice, onSeason, season };
};
