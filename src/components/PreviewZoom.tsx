import { Maximize2Icon, XIcon } from 'lucide-react';
import { useRef } from 'react';

import { FormSheet } from '@/components/FormSheet';
import { Button } from '@/components/ui/button';
import { type FormLayout } from '@/lib/forms/layout';
import { type TextRun } from '@/lib/forms/render-model';
import { t } from '@/lib/i18n';

type PreviewZoomProps = {
  ariaLabel: string;
  layout: FormLayout;
  runs: readonly TextRun[];
};

// A full-size view of the form, so the small preview's digits can be checked.
export const PreviewZoom = ({ ariaLabel, layout, runs }: PreviewZoomProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button
        onClick={() => {
          dialogRef.current?.showModal();
        }}
        size="sm"
        type="button"
        variant="outline"
      >
        <Maximize2Icon
          aria-hidden="true"
          className="size-3.5"
        />
        {t.preview.zoom}
      </Button>
      <dialog
        aria-labelledby="zoom-title"
        className="m-auto max-h-[95dvh] w-[min(1400px,96vw)] max-w-none rounded-xl border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/60"
        onClick={(event) => {
          // A click on the backdrop lands on the dialog element itself.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        ref={dialogRef}
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 py-2">
          <h2
            className="text-base font-semibold"
            id="zoom-title"
          >
            {t.preview.zoomTitle}
          </h2>
          <Button
            aria-label={t.preview.zoomClose}
            onClick={() => {
              dialogRef.current?.close();
            }}
            size="icon"
            type="button"
            variant="ghost"
          >
            <XIcon
              aria-hidden="true"
              className="size-4"
            />
          </Button>
        </div>
        <section
          aria-labelledby="zoom-title"
          className="overflow-auto p-3"
          // Keyboard users can scroll the wide form with the arrow keys.
          tabIndex={0} // NOSONAR: a scrollable region must be focusable (WCAG 2.1.1).
        >
          <div className="min-w-[900px] rounded-lg bg-muted/50 p-3">
            <FormSheet
              ariaLabel={ariaLabel}
              className="sheet-screen block h-auto w-full rounded-md shadow-sm ring-1 ring-border"
              layout={layout}
              runs={runs}
            />
          </div>
        </section>
      </dialog>
    </>
  );
};
