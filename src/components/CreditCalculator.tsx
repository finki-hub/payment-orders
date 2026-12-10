import { useState } from 'react';

import type { CreditPrice } from '@/lib/presets';

import { Input, Select } from '@/components/ui/field';
import { participationTotal } from '@/lib/credits';
import { fieldId, hintId } from '@/lib/field-ids';
import { format, t } from '@/lib/i18n';

type CreditCalculatorProps = {
  onAmount: (amount: string) => void;
  prices: readonly CreditPrice[];
};

const amountText = (total: number) => `${total},00`;

// Fills the amount from the number of credits and the kind of study.
export const CreditCalculator = ({
  onAmount,
  prices,
}: CreditCalculatorProps) => {
  const [credits, setCredits] = useState('');
  const [quotaId, setQuotaId] = useState(prices[0]?.id ?? '');
  const price = prices.find((entry) => entry.id === quotaId);
  const total = participationTotal(credits, price);

  const update = (nextCredits: string, nextQuotaId: string) => {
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
              {entry.label}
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
