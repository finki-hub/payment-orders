import { SOURCES } from '@/lib/constants';
import { t } from '@/lib/i18n';

// Built on each render, so the labels follow the current language.
const sourceLinks = () => [
  { href: SOURCES.nbrmInstruction, label: t.footer.sourcesNbrm },
  { href: SOURCES.kbGuide, label: t.footer.sourcesKb },
  { href: SOURCES.nlbCodes, label: t.footer.sourcesNlb },
];

export const Footer = () => (
  <footer className="mt-8 border-t print:hidden">
    <div className="container mx-auto grid gap-3 py-6 text-xs text-muted-foreground">
      <p className="max-w-3xl">{t.footer.disclaimer}</p>
      <p>{t.footer.privacy}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-medium text-foreground">{t.footer.sources}:</span>
        {sourceLinks().map((link) => (
          <a
            className="inline-block py-1 underline underline-offset-2 hover:text-foreground"
            href={link.href}
            key={link.href}
            rel="noopener noreferrer"
            target="_blank"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  </footer>
);
