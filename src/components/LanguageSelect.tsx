import { ChevronDownIcon, GlobeIcon } from 'lucide-react';

import { isLanguage, type Language, languageNames, t } from '@/lib/i18n';

type LanguageSelectProps = {
  language: Language;
  onChange: (language: Language) => void;
};

const LANGUAGES = Object.keys(languageNames).filter(isLanguage);

// The header's language picker: shows the code like the other FINKI Hub
// sites, while a native select underneath lists the languages by name.
export const LanguageSelect = ({ language, onChange }: LanguageSelectProps) => (
  <div className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-input bg-background px-2.5 text-sm font-medium ring-offset-background transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
    <GlobeIcon
      aria-hidden="true"
      className="size-4"
    />
    <span aria-hidden="true">{language.toUpperCase()}</span>
    <ChevronDownIcon
      aria-hidden="true"
      className="size-4 opacity-50"
    />
    <select
      aria-label={t.header.language}
      className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      data-testid="language-select"
      onChange={(event) => {
        if (isLanguage(event.target.value)) onChange(event.target.value);
      }}
      value={language}
    >
      {LANGUAGES.map((code) => (
        <option
          key={code}
          lang={code}
          value={code}
        >
          {languageNames[code]}
        </option>
      ))}
    </select>
  </div>
);
