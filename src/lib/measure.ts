import type { Measure } from '@/lib/text-fit';

import { renderStyle } from '@/lib/forms/render-style';
import { charCount } from '@/lib/text';

// Average Inter advance as a share of the font size, for environments without
// a canvas (tests, very old browsers).
const FALLBACK_ADVANCE = 0.56;

export const approximateMeasure: Measure = (text, fontSize, fontWeight) =>
  charCount(text) *
  fontSize *
  FALLBACK_ADVANCE *
  (fontWeight >= 600 ? 1.05 : 1);

const context: { value: CanvasRenderingContext2D | null | undefined } = {
  value: undefined,
};

// Measures with the same font the SVG uses. Call again after fonts load.
export const canvasMeasure: Measure = (text, fontSize, fontWeight) => {
  if (context.value === undefined) {
    try {
      context.value = document.createElement('canvas').getContext('2d');
    } catch {
      context.value = null;
    }
  }

  if (!context.value) {
    return approximateMeasure(text, fontSize, fontWeight);
  }

  context.value.font = `${String(fontWeight)} ${String(fontSize)}px ${renderStyle.fontFamily}`;

  return context.value.measureText(text).width;
};
