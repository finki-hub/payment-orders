import { useEffect, useRef } from 'react';

import { trackOrderPrinted } from '@/lib/analytics';
import { type PrintLayout, printOrder } from '@/lib/print';

type PrintContext = {
  layout: PrintLayout;
  presetId: string;
  withHeading: boolean;
};

// Counts every print once, whether it starts from the Печати button or from
// the browser (Ctrl+P, the menu).
export const usePrintTracking = (context: PrintContext) => {
  const latest = useRef(context);
  const fromButton = useRef(false);

  useEffect(() => {
    latest.current = context;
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
    void printOrder(latest.current.layout);
  };
};
