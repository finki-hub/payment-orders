import { type Language, t } from '@/lib/i18n';
import { pageMeta } from '@/lib/preset-pages';

const OPEN_GRAPH_LOCALES: Record<Language, string> = {
  en: 'en_GB',
  mk: 'mk_MK',
  sq: 'sq_AL',
  tr: 'tr_TR',
};

// Points the document's language, title, description and canonical address
// at the current language and preset. The built pages carry the Macedonian
// ones for crawlers.
export const updatePageMetadata = (
  language: Language,
  presetId: null | string,
  page: Document,
): void => {
  const { description, title, url } = pageMeta(presetId, t);

  page.documentElement.lang = language;
  page.title = title;

  const tags = [
    ['meta[name="description"]', description],
    ['meta[property="og:title"]', title],
    ['meta[property="og:description"]', description],
    ['meta[property="og:image:alt"]', title],
    ['meta[property="og:locale"]', OPEN_GRAPH_LOCALES[language]],
    ['meta[property="og:url"]', url],
    ['meta[name="twitter:title"]', title],
    ['meta[name="twitter:description"]', description],
  ] as const;

  for (const [selector, content] of tags) {
    page.head.querySelector(selector)?.setAttribute('content', content);
  }

  page.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
};
