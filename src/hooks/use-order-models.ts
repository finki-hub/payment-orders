import { useMemo } from 'react';

import { useFontsVersion } from '@/hooks/use-fonts-ready';
import { displayValue } from '@/lib/forms/ktb-display';
import { ktbLayout } from '@/lib/forms/ktb-layout';
import {
  KTB_FIELD_IDS,
  type KtbFieldId,
  type KtbOrder,
} from '@/lib/forms/ktb-order';
import { validateKtbOrder } from '@/lib/forms/ktb-warnings';
import { buildRenderModel } from '@/lib/forms/render-model';
import { canvasMeasure } from '@/lib/measure';

const displayValues = (order: KtbOrder) =>
  Object.fromEntries(KTB_FIELD_IDS.map((id) => [id, displayValue(order, id)]));

// Everything derived from the order: display strings, the preview and print
// drawings, and the warnings (including text that does not fit).
export const useOrderModels = (order: KtbOrder, withGuides: boolean) => {
  const fontsVersion = useFontsVersion();
  const values = useMemo(() => displayValues(order), [order]);

  // fontsVersion is a dependency so text is measured again once Inter loads.
  const previewModel = useMemo(
    () =>
      buildRenderModel(ktbLayout, {
        measure: canvasMeasure,
        placeholders: fontsVersion >= 0,
        values,
      }),
    [values, fontsVersion],
  );
  const printModel = useMemo(
    () =>
      buildRenderModel(ktbLayout, {
        measure: canvasMeasure,
        placeholders: withGuides && fontsVersion >= 0,
        values,
      }),
    [values, withGuides, fontsVersion],
  );

  const warnings = useMemo(
    () => validateKtbOrder(order, previewModel.overflow),
    [order, previewModel.overflow],
  );
  const warningsByField = useMemo(() => {
    const map = new Map<KtbFieldId, string[]>();

    for (const warning of warnings) {
      map.set(warning.field, [
        ...(map.get(warning.field) ?? []),
        warning.message,
      ]);
    }

    return map;
  }, [warnings]);

  return { previewModel, printModel, values, warnings, warningsByField };
};
