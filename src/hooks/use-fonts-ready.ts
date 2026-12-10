import { useEffect, useState } from 'react';

// A counter that changes whenever web fonts finish loading, so text measured
// with a fallback font is measured again with Inter.
export const useFontsVersion = (): number => {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const fonts = (document as Partial<Document>).fonts;
    const state = { active: true };
    const bump = () => {
      if (state.active) setVersion((value) => value + 1);
    };
    const waitForFonts = async () => {
      try {
        await fonts?.ready;
      } finally {
        bump();
      }
    };

    void waitForFonts();
    fonts?.addEventListener('loadingdone', bump);

    return () => {
      state.active = false;
      fonts?.removeEventListener('loadingdone', bump);
    };
  }, []);

  return version;
};
