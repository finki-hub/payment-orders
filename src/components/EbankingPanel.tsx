import { CopyIcon } from 'lucide-react';

import type { EbankingFieldId, EbankingValue } from '@/lib/ebanking';

import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { t } from '@/lib/i18n';

type EbankingPanelProps = {
  onCopy: (id: EbankingFieldId, value: string, label: string) => void;
  values: readonly EbankingValue[];
};

export const EbankingPanel = ({ onCopy, values }: EbankingPanelProps) => (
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
      {values.map((item) => (
        <div
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-2"
          data-ebanking={item.id}
          key={item.id}
        >
          <dt className="col-start-1 text-xs text-muted-foreground">
            {item.label}
          </dt>
          <dd className="col-start-1 font-mono text-sm break-words">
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
              disabled={item.value.length === 0}
              onClick={() => {
                onCopy(item.id, item.value, item.label);
              }}
              size="sm"
              type="button"
              variant="outline"
            >
              <CopyIcon
                aria-hidden="true"
                className="size-3.5"
              />
              <span className="sr-only sm:not-sr-only">{t.actions.copy}</span>
            </Button>
          </dd>
        </div>
      ))}
    </dl>
  </Panel>
);
