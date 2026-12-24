import { useEffect, useRef, useState } from 'react';

import { CreditInputs } from '@/components/CreditInputs';
import { Select } from '@/components/ui/field';
import { type CreditChoice, participationTotal } from '@/lib/credits';
import { fieldId, hintId } from '@/lib/field-ids';
import { format, t } from '@/lib/i18n';
import {
  amountFromDeni,
  displayDeni,
  participationDeni,
  shortDeni,
} from '@/lib/preset-amounts';
import { presetsData } from '@/lib/presets';

type CreditCalculatorProps = {
  // The amount now on the order; an empty one is filled from the choice.
  amount: string;
  choice: CreditChoice;
  onAmount: (amount: string) => void;
  onChoice: (choice: CreditChoice) => void;
};

const INSTALMENTS = [1, 2, 3] as const;

// Fills the amount from the credits and kind of study, whole or as one of up
// to three instalments.
export const CreditCalculator = ({
  amount,
  choice,
  onAmount,
  onChoice,
}: CreditCalculatorProps) => {
  const [instalments, setInstalments] = useState(1);
  const deni = participationDeni(choice, instalments);
  const firstRunRef = useRef(true);

  // On first appearance only an empty amount is filled, so an amount from a
  // share link stays; after that every change of the inputs refills it.
  useEffect(() => {
    const fill = !firstRunRef.current || amount.trim().length === 0;

    firstRunRef.current = false;
    if (fill && deni !== null) onAmount(amountFromDeni(deni));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Follows the inputs, not the amount.
  }, [deni]);

  const price = presetsData.creditPrices.find(
    (entry) => entry.id === choice.quotaId,
  );
  const total = participationTotal(choice.credits, price);
  const isRounded =
    price !== undefined && total !== Number(choice.credits) * price.price;

  return (
    <div
      className="grid gap-3 rounded-lg border p-3 grid-cols-[7rem_minmax(0,1fr)] max-[359px]:grid-cols-[5.5rem_minmax(0,1fr)]"
      data-testid="credit-calculator"
    >
      <CreditInputs
        choice={choice}
        onChoice={onChoice}
      />
      <div className="col-span-2 grid gap-1.5">
        <label
          className="text-sm font-medium"
          htmlFor={fieldId('instalments')}
        >
          {t.presets.instalments}
        </label>
        <Select
          id={fieldId('instalments')}
          onChange={(event) => {
            setInstalments(Number(event.target.value));
          }}
          value={String(instalments)}
        >
          {INSTALMENTS.map((count) => (
            <option
              key={count}
              value={count}
            >
              {count === 1
                ? t.presets.instalmentsWhole
                : format(t.presets.instalmentsCount, { count })}
            </option>
          ))}
        </Select>
      </div>
      {total === null || price === undefined ? null : (
        <p
          className="col-span-2 text-sm text-muted-foreground"
          id={hintId('credits')}
        >
          {format(t.editor.creditsFormula, {
            credits: choice.credits.trim(),
            equals: isRounded ? '≈' : '=',
            price: shortDeni(Math.round(price.price * 100)),
            total: displayDeni(Math.round(total * 100)),
          })}
          {instalments > 1
            ? ` ${format(t.presets.instalmentNote, { count: instalments })}`
            : null}
        </p>
      )}
    </div>
  );
};
