import { useEffect, useSyncExternalStore } from 'react';

import {
  currentLanguage,
  type Language,
  setLanguage,
  subscribeLanguage,
} from '@/lib/i18n';
import { updatePageMetadata } from '@/lib/page-metadata';

// The current language. Calling it from App re-renders the whole tree when
// the language changes.
export const useLanguage = (): [Language, (language: Language) => void] => {
  const language = useSyncExternalStore(subscribeLanguage, currentLanguage);

  useEffect(() => {
    updatePageMetadata(language, document);
  }, [language]);

  return [language, setLanguage];
};
