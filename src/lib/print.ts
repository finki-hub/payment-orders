export const fontsReady = async (doc: Document = document): Promise<void> => {
  try {
    await doc.fonts.ready;
  } catch {
    // Without the Font Loading API the browser prints with what it has.
  }
};

// Waits for fonts, then opens the print dialog (A4 landscape, see index.css).
export const printOrder = async (): Promise<void> => {
  await fontsReady();
  print();
};
