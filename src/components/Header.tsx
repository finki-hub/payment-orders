import { siGithub } from 'simple-icons';

import { LanguageSelect } from '@/components/LanguageSelect';
import { ThemeToggle } from '@/components/ThemeToggle';
import { IconLink } from '@/components/ui/icon-controls';
import { HUB_URL, REPO_URL } from '@/lib/constants';
import { type Language, t } from '@/lib/i18n';

const GitHubIcon = () => (
  <svg
    aria-hidden="true"
    className="h-5 w-5"
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d={siGithub.path} />
  </svg>
);

type HeaderProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
};

export const Header = ({ language, onLanguageChange }: HeaderProps) => (
  <header className="border-b print:hidden">
    <div className="container mx-auto flex h-14 items-center gap-3">
      <a
        className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        href={HUB_URL}
      >
        <img
          alt={t.header.home}
          className="block h-9 w-9 object-contain"
          height={36}
          src="/logo.png"
          width={36}
        />
      </a>
      <p className="min-w-0 flex-1 truncate text-base font-bold tracking-tight sm:text-lg">
        {t.metadata.title}
      </p>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <LanguageSelect
          language={language}
          onChange={onLanguageChange}
        />
        <IconLink
          href={REPO_URL}
          rel="noopener noreferrer"
          target="_blank"
          title={t.header.github}
        >
          <GitHubIcon />
        </IconLink>
        <ThemeToggle />
      </div>
    </div>
  </header>
);
