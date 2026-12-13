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

  return [language, setLanguage];
};

// Keeps the title, description and canonical URL on the language and preset.
export const usePageMetadata = (language: Language, presetId: string) => {
  useEffect(() => {
    updatePageMetadata(language, presetId, document);
  }, [language, presetId]);
};
