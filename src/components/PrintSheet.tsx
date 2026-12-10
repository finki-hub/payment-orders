import type { TextRun } from '@/lib/forms/render-model';

import { FormSheet } from '@/components/FormSheet';
import { ktbLayout } from '@/lib/forms/ktb-layout';

type PrintSheetProps = {
  ariaLabel: string;
  runs: readonly TextRun[];
};

// Only this element is visible in print. Sizes are in millimetres so the form
// fits exactly one A4 landscape page at 100 % scale.
export const PrintSheet = ({ ariaLabel, runs }: PrintSheetProps) => (
  <div
    className="hidden bg-white text-black print:block"
    id="print-sheet"
  >
    <div className="w-[277mm]">
      <FormSheet
        ariaLabel={ariaLabel}
        className="block h-auto w-full"
        layout={ktbLayout}
        runs={runs}
      />
    </div>
  </div>
);
