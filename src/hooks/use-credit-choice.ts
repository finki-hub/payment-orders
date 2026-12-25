import { useState } from 'react';

import {
  type CreditChoice,
  readCreditChoice,
  writeCreditChoice,
} from '@/lib/credits';
import { currentSeason } from '@/lib/preset-amounts';
import { CHOICE_PARAM, presetFromPath } from '@/lib/preset-pages';
import { findPreset, presetsData } from '@/lib/presets';

const onCalculatorPage = (): boolean =>
  findPreset(presetFromPath(location.pathname))?.creditCalculator === true;

// A link to a kind of study with one price a semester:
// /participation/?choice=masters.
const linkedChoice = (): CreditChoice | null => {
  if (!onCalculatorPage()) return null;

  const linked = new URLSearchParams(location.search).get(CHOICE_PARAM);
  const price = presetsData.creditPrices.find(({ id }) => id === linked);

  return price?.credits === undefined
    ? null
    : { credits: String(price.credits), quotaId: price.id };
};

const initialChoice = (): CreditChoice => {
  const linked = linkedChoice();

  if (linked) return linked;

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

    // The address no longer names what is on screen; a reload reads the device.
    const url = new URL(location.href);

    if (!(onCalculatorPage() && url.searchParams.has(CHOICE_PARAM))) {
      return;
    }

    url.searchParams.delete(CHOICE_PARAM);
    history.replaceState(null, '', url);
  };

  return [choice, changeChoice] as const;
};

// The semester planner's inputs: the season and the credit choice.
export const usePlanner = () => {
  const [creditChoice, onCreditChoice] = useCreditChoice();
  const [season, onSeason] = useState(currentSeason);

  return { creditChoice, onCreditChoice, onSeason, season };
};
