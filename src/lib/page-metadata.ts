import { type Language, t } from '@/lib/i18n';

const OPEN_GRAPH_LOCALES: Record<Language, string> = {
  en: 'en_GB',
  mk: 'mk_MK',
  sq: 'sq_AL',
  tr: 'tr_TR',
};

// Points the document's language, title and description at the current
// dictionary. index.html carries the Macedonian ones for crawlers.
export const updatePageMetadata = (
  language: Language,
  page: Document,
): void => {
  const { description, title } = t.metadata;

  page.documentElement.lang = language;
  page.title = title;

  const tags = [
    ['meta[name="description"]', description],
    ['meta[property="og:title"]', title],
    ['meta[property="og:description"]', description],
    ['meta[property="og:image:alt"]', title],
    ['meta[property="og:locale"]', OPEN_GRAPH_LOCALES[language]],
    ['meta[name="twitter:title"]', title],
    ['meta[name="twitter:description"]', description],
  ] as const;

  for (const [selector, content] of tags) {
    page.head.querySelector(selector)?.setAttribute('content', content);
  }
};
