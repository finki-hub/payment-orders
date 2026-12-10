// Drawing constants shared by every form renderer (canvas units), kept out of
// the components. Values match docs/spec/reference/FINKI-uplatnici-KTB.pdf.
export const renderStyle = {
  // Bold amount in the Износ box (reference: 14 pt at 0.624 pt/px).
  amountSize: 22,
  // Baseline offset below the vertical middle of a box, as a share of the font size.
  baselineShift: 0.35,
  color: '#000000',
  fontFamily: "'Inter Variable', Inter, 'Liberation Sans', Arial, sans-serif",
  lineHeight: 1.25,
  // Smallest font a value shrinks to before it is reported as overflowing.
  minValueSize: 14,
  placeholderColor: '#737373',
  shrinkStep: 0.5,
  stroke: 1.2,
  textPadX: 8,
  // Left padding of digits drawn with wide letter spacing.
  widePadX: 12,
} as const;
