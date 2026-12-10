import type { TextRun } from '@/lib/forms/render-model';
import type { PrintLayout } from '@/lib/print';

import { FormSheet } from '@/components/FormSheet';
import { PrintHeading } from '@/components/PrintHeading';
import { ktbLayout } from '@/lib/forms/ktb-layout';

type PrintSheetProps = {
  ariaLabel: string;
  heading: null | { subtitle: string; title: string };
  layout: PrintLayout;
  runs: readonly TextRun[];
};

// Only this element is visible in print. Sizes are in millimetres so each
// layout fits exactly one A4 page at 100 % scale.
export const PrintSheet = ({
  ariaLabel,
  heading,
  layout,
  runs,
}: PrintSheetProps) => {
  const copy = (
    <div className={layout === 'single' ? 'w-[277mm]' : 'w-[190mm]'}>
      {heading ? (
        <PrintHeading
          subtitle={heading.subtitle}
          title={heading.title}
        />
      ) : null}
      <FormSheet
        ariaLabel={ariaLabel}
        className="block h-auto w-full"
        layout={ktbLayout}
        runs={runs}
      />
    </div>
  );

  return (
    <div
      className="hidden bg-white text-black print:block"
      data-layout={layout}
      id="print-sheet"
    >
      {layout === 'single' ? (
        copy
      ) : (
        <div className="flex flex-col items-center">
          {copy}
          <div
            aria-hidden="true"
            className="my-[5mm] w-[190mm] border-t border-dashed border-neutral-500"
            data-cut-line
          />
          {copy}
        </div>
      )}
    </div>
  );
};
