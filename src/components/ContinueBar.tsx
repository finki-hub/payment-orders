import { ArrowDownIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { fieldId } from '@/lib/field-ids';
import { t } from '@/lib/i18n';

const EDITOR_TITLE_ID = 'editor-title';

// Whether the form starts below the screen, so the next step is out of sight.
const useEditorBelow = (): boolean => {
  const [below, setBelow] = useState(false);

  useEffect(() => {
    const title = document.querySelector(`#${EDITOR_TITLE_ID}`);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry)
        setBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });

    if (title) observer.observe(title);

    return () => {
      observer.disconnect();
    };
  }, []);

  return below;
};

const goToEditor = () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document
    .querySelector(`#${EDITOR_TITLE_ID}`)
    ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  document
    .querySelector<HTMLElement>(`#${fieldId('payerName')}`)
    ?.focus({ preventScroll: true });
};

// After a pick, the chosen payment and a way down to the form, while the form
// is still below the screen (the list is long, especially on a phone).
export const ContinueBar = ({
  amount,
  title,
}: {
  amount: string | undefined;
  title: string;
}) => {
  const below = useEditorBelow();

  if (!below) return null;

  return (
    <div
      className="sticky bottom-3 z-40 mt-4 print:hidden"
      data-testid="continue-bar"
    >
      <div className="flex items-center gap-3 rounded-xl border bg-background/95 p-2 pl-4 shadow-lg backdrop-blur">
        <p className="grid min-w-0 flex-1 text-sm">
          <span className="truncate font-semibold">{title}</span>
          {amount === undefined ? null : (
            <span className="truncate text-xs text-muted-foreground">
              {amount}
            </span>
          )}
        </p>
        <Button
          onClick={goToEditor}
          type="button"
        >
          {t.presets.continue}
          <ArrowDownIcon
            aria-hidden="true"
            className="size-4"
          />
        </Button>
      </div>
    </div>
  );
};
