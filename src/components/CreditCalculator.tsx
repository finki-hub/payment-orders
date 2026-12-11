import { useEffect, useState } from 'react';

import { Input, Select } from '@/components/ui/field';
import {
  participationTotal,
  readCreditChoice,
  writeCreditChoice,
} from '@/lib/credits';
import { fieldId, hintId } from '@/lib/field-ids';
import { format, t } from '@/lib/i18n';
import { type CreditPrice, creditPriceLabel } from '@/lib/presets';

type CreditCalculatorProps = {
  // The amount now on the order; an empty one is filled from the saved choice.
  amount: string;
  onAmount: (amount: string) => void;
  prices: readonly CreditPrice[];
};

const amountText = (total: number) => `${total},00`;

// Fills the amount from the number of credits and the kind of study.
export const CreditCalculator = ({
  amount,
  onAmount,
  prices,
}: CreditCalculatorProps) => {
  const [saved] = useState(readCreditChoice);
  const [credits, setCredits] = useState(saved?.credits ?? '');
  const [quotaId, setQuotaId] = useState(
    prices.some((entry) => entry.id === saved?.quotaId)
      ? (saved?.quotaId ?? '')
      : (prices[0]?.id ?? ''),
  );
  const price = prices.find((entry) => entry.id === quotaId);
  const total = participationTotal(credits, price);

  // Opening participation again fills the amount from last time.
  useEffect(() => {
    if (total !== null && amount.trim().length === 0) {
      onAmount(amountText(total));
    }
    // Only when the calculator first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Runs once on mount.
  }, []);

  const update = (nextCredits: string, nextQuotaId: string) => {
    writeCreditChoice({ credits: nextCredits, quotaId: nextQuotaId });

    const next = participationTotal(
      nextCredits,
      prices.find((entry) => entry.id === nextQuotaId),
    );

    if (next !== null) onAmount(amountText(next));
  };

  return (
    <div
      className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[8rem_minmax(0,1fr)]"
      data-testid="credit-calculator"
    >
      <div className="grid gap-1.5">
        <label
          className="text-sm font-medium"
          htmlFor={fieldId('credits')}
        >
          {t.editor.credits}
        </label>
        <Input
          aria-describedby={total === null ? undefined : hintId('credits')}
          className="font-mono tabular-nums"
          id={fieldId('credits')}
          inputMode="numeric"
          maxLength={3}
          onChange={(event) => {
            setCredits(event.target.value);
            update(event.target.value, quotaId);
          }}
          placeholder="30"
          value={credits}
        />
      </div>
      <div className="grid gap-1.5">
        <label
          className="text-sm font-medium"
          htmlFor={fieldId('quota')}
        >
          {t.editor.creditsQuota}
        </label>
        <Select
          id={fieldId('quota')}
          onChange={(event) => {
            setQuotaId(event.target.value);
            update(credits, event.target.value);
          }}
          value={quotaId}
        >
          {prices.map((entry) => (
            <option
              key={entry.id}
              value={entry.id}
            >
              {creditPriceLabel(entry)}
            </option>
          ))}
        </Select>
      </div>
      {total === null || price === undefined ? null : (
        <p
          className="text-sm text-muted-foreground sm:col-span-2"
          id={hintId('credits')}
        >
          {format(t.editor.creditsFormula, {
            credits: credits.trim(),
            price: price.price,
            total,
          })}
        </p>
      )}
    </div>
  );
};
