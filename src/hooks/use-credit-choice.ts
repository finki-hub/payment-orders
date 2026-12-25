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

const CREDITS_PARAM = 'credits';
const LINKED_CREDITS = /^[1-9]\d{0,2}$/u;

// A link to a kind of study: /participation/?choice=masters has one price a
// semester, /participation/?choice=state&credits=30 depends on the credits. Without
// them the saved ones stay.
const linkedChoice = (): CreditChoice | null => {
  if (!onCalculatorPage()) return null;

  const params = new URLSearchParams(location.search);
  const price = presetsData.creditPrices.find(
    ({ id }) => id === params.get(CHOICE_PARAM),
  );
  const credits =
    price?.credits === undefined
      ? (params.get(CREDITS_PARAM) ?? '')
      : String(price.credits);

  return price === undefined
    ? null
    : {
        credits: LINKED_CREDITS.test(credits)
          ? credits
          : (readCreditChoice()?.credits ?? ''),
        quotaId: price.id,
      };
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
    url.searchParams.delete(CREDITS_PARAM);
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
