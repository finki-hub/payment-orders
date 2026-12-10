import { useEffect, useRef } from 'react';

import { trackOrderPrinted } from '@/lib/analytics';
import { printOrder } from '@/lib/print';

// Counts every print once, whether it starts from the Печати button or from
// the browser (Ctrl+P, the menu).
export const usePrintTracking = (presetId: string) => {
  const latest = useRef(presetId);
  const fromButton = useRef(false);

  useEffect(() => {
    latest.current = presetId;
  });

  useEffect(() => {
    const onBeforePrint = () => {
      if (!fromButton.current) trackOrderPrinted(latest.current);
    };
    const onAfterPrint = () => {
      fromButton.current = false;
    };

    addEventListener('beforeprint', onBeforePrint);
    addEventListener('afterprint', onAfterPrint);

    return () => {
      removeEventListener('beforeprint', onBeforePrint);
      removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  return () => {
    fromButton.current = true;
    trackOrderPrinted(latest.current);
    void printOrder();
  };
};
