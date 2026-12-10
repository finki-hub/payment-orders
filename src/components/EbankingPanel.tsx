import { CheckIcon, CopyIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import type { EbankingFieldId, EbankingValue } from '@/lib/ebanking';

import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type EbankingPanelProps = {
  onCopy: (
    id: EbankingFieldId,
    value: string,
    label: string,
  ) => Promise<boolean>;
  values: readonly EbankingValue[];
};

const CONFIRMATION_MS = 2_000;

// Names and descriptions read better in the normal font; codes stay monospaced.
const TEXT_VALUES = new Set<EbankingFieldId>(['description', 'payeeName']);

export const EbankingPanel = ({ onCopy, values }: EbankingPanelProps) => {
  // The value copied last shows "Копирано" for a moment.
  const [copiedId, setCopiedId] = useState<EbankingFieldId | null>(null);

  useEffect(() => {
    const timer =
      copiedId === null
        ? undefined
        : setTimeout(() => {
            setCopiedId(null);
          }, CONFIRMATION_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [copiedId]);

  const copy = async (item: EbankingValue) => {
    const ok = await onCopy(item.id, item.value, item.label);

    setCopiedId(ok ? item.id : null);
  };

  return (
    <Panel
      aria-labelledby="ebanking-title"
      className="grid gap-3"
    >
      <div>
        <PanelTitle id="ebanking-title">{t.ebanking.title}</PanelTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.ebanking.description}
        </p>
      </div>
      <dl className="divide-y rounded-lg border">
        {values.map((item) => {
          const copied = copiedId === item.id;

          return (
            <div
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-2"
              data-ebanking={item.id}
              key={item.id}
            >
              <dt className="col-start-1 text-xs text-muted-foreground">
                {item.label}
              </dt>
              <dd
                className={cn(
                  'col-start-1 text-sm break-words',
                  !TEXT_VALUES.has(item.id) && 'font-mono',
                )}
              >
                {item.value.length > 0 ? (
                  item.value
                ) : (
                  <span className="font-sans text-muted-foreground">
                    {t.ebanking.empty}
                  </span>
                )}
              </dd>
              <dd className="col-start-2 row-span-2 row-start-1">
                <Button
                  aria-label={`${t.actions.copy}: ${item.label}`}
                  className={
                    copied
                      ? 'border-primary text-primary sm:min-w-28'
                      : 'sm:min-w-28'
                  }
                  data-copied={copied || undefined}
                  disabled={item.value.length === 0}
                  onClick={() => {
                    void copy(item);
                  }}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {copied ? (
                    <CheckIcon
                      aria-hidden="true"
                      className="size-3.5"
                    />
                  ) : (
                    <CopyIcon
                      aria-hidden="true"
                      className="size-3.5"
                    />
                  )}
                  <span className="sr-only sm:not-sr-only">
                    {copied ? t.actions.copyDone : t.actions.copy}
                  </span>
                </Button>
              </dd>
            </div>
          );
        })}
      </dl>
    </Panel>
  );
};
