export type PrintLayout = 'double' | 'single';

// @page cannot depend on a class, so the rule for the chosen layout is injected
// into the document. It is kept in sync with the layout, so Ctrl+P also prints right.
export const pageRule = (layout: PrintLayout): string =>
  layout === 'single'
    ? '@page { size: A4 landscape; margin: 10mm; }'
    : '@page { size: A4 portrait; margin: 10mm; }';

const pageSheets = new WeakMap<Document, CSSStyleSheet>();

// A constructed stylesheet, so the strict CSP (no inline styles) allows it.
export const applyPageRule = (
  layout: PrintLayout,
  doc: Document = document,
): void => {
  let sheet = pageSheets.get(doc);

  if (!sheet) {
    sheet = new CSSStyleSheet();
    pageSheets.set(doc, sheet);
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
  }

  sheet.replaceSync(`@media print { ${pageRule(layout)} }`);
};

export const fontsReady = async (doc: Document = document): Promise<void> => {
  try {
    await doc.fonts.ready;
  } catch {
    // Without the Font Loading API the browser prints with what it has.
  }
};

// Waits for fonts, sets the page size, then opens the print dialog.
export const printOrder = async (layout: PrintLayout): Promise<void> => {
  await fontsReady();
  applyPageRule(layout);
  print();
};
