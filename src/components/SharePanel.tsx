import { CheckIcon, Link2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Panel, PanelTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/field';
import { format, t } from '@/lib/i18n';

type SharePanelProps = {
  changedLabels: readonly string[];
  descriptionChanged: boolean;
  includeDescription: boolean;
  onCopy: () => Promise<boolean>;
  onIncludeDescriptionChange: (value: boolean) => void;
};

const CONFIRMATION_MS = 3_000;

export const SharePanel = ({
  changedLabels,
  descriptionChanged,
  includeDescription,
  onCopy,
  onIncludeDescriptionChange,
}: SharePanelProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = copied
      ? setTimeout(() => {
          setCopied(false);
        }, CONFIRMATION_MS)
      : undefined;

    return () => {
      clearTimeout(timer);
    };
  }, [copied]);

  const copy = async () => {
    setCopied(await onCopy());
  };

  return (
    <Panel
      aria-labelledby="share-title"
      className="grid gap-3"
    >
      <PanelTitle id="share-title">{t.share.button}</PanelTitle>
      <p className="text-sm text-muted-foreground">{t.share.hint}</p>
      <p
        className="text-sm"
        data-testid="share-fields"
      >
        {changedLabels.length > 0
          ? format(t.share.changed, { fields: changedLabels.join(', ') })
          : t.share.unchanged}
      </p>
      {descriptionChanged ? (
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <Checkbox
            aria-describedby="share-description-hint"
            checked={includeDescription}
            className="mt-0.5"
            onChange={(event) => {
              onIncludeDescriptionChange(event.target.checked);
            }}
          />
          <span>
            {t.share.includeDescription}
            <span
              className="block text-xs text-muted-foreground"
              id="share-description-hint"
            >
              {t.share.includeDescriptionHint}
            </span>
          </span>
        </label>
      ) : null}
      <Button
        className="w-full sm:w-fit"
        onClick={() => {
          void copy();
        }}
        type="button"
        variant="outline"
      >
        {copied ? (
          <CheckIcon
            aria-hidden="true"
            className="size-4"
          />
        ) : (
          <Link2Icon
            aria-hidden="true"
            className="size-4"
          />
        )}
        {t.share.button}
      </Button>
    </Panel>
  );
};
