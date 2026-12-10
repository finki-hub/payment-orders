import { InfoIcon, XIcon } from 'lucide-react';
import { useState } from 'react';

import { NOTICE_STORAGE_KEY } from '@/lib/constants';
import { t } from '@/lib/i18n';
import { readStorage, writeStorage } from '@/lib/safe-storage';

export const Pp50Notice = () => {
  const [hidden, setHidden] = useState(
    () => readStorage(NOTICE_STORAGE_KEY) === '1',
  );

  if (hidden) return null;

  return (
    <div
      className="flex items-start gap-3 rounded-lg border border-info/40 bg-info/10 p-3 text-sm"
      role="note"
    >
      <InfoIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-info"
      />
      <p className="flex-1">{t.app.noticeText}</p>
      <button
        aria-label={t.app.noticeDismiss}
        className="-m-1 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => {
          writeStorage(NOTICE_STORAGE_KEY, '1');
          setHidden(true);
        }}
        type="button"
      >
        <XIcon
          aria-hidden="true"
          className="size-4"
        />
      </button>
    </div>
  );
};
