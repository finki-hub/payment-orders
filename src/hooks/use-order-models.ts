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
import { type Language } from '@/lib/i18n';
import { canvasMeasure } from '@/lib/measure';

const displayValues = (order: KtbOrder) =>
  Object.fromEntries(KTB_FIELD_IDS.map((id) => [id, displayValue(order, id)]));

// Everything derived from the order: display strings, the preview and print
// drawings (the printout has no grey hints), and the warnings (including text that does not fit).
// `language` is a dependency so warnings are written again after a switch.
export const useOrderModels = (order: KtbOrder, language: Language) => {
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
        placeholders: false,
        values,
      }),
    [values, fontsVersion],
  );

  const warnings = useMemo(
    () => validateKtbOrder(order, previewModel.overflow),
    [order, previewModel.overflow, language],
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
