import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

import { CANONICAL_URL } from './src/lib/constants.ts';
import { translations } from './src/lib/i18n.ts';
import { paymentsIndex } from './src/lib/payments-index.ts';
import {
  pageMeta,
  PRESET_PAGE_IDS,
  presetPagePath,
} from './src/lib/preset-pages.ts';

// Without web vitals, whose failed download must not stop the SDK.
const posthogModulePattern =
  /[/\\]node_modules[/\\]posthog-js[/\\](?!dist[/\\]web-vitals)/u;
const REVISION = /^[\da-f]{40}$/u;

// GitHub Actions sets GITHUB_SHA for every deploy. Anything else is ignored.
const buildRevision = (sha = process.env.GITHUB_SHA) =>
  typeof sha === 'string' && REVISION.test(sha) ? sha : null;

// Cloudflare Pages serves 404.html with a 404 status for unknown paths
// instead of falling back to index.html with a 200.
const notFoundPage = {
  apply: 'build',
  name: 'not-found-page',
  writeBundle: (options, bundle) => {
    const index = bundle['index.html'];
    if (index?.type !== 'asset' || !options.dir) return;
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Vite's own output directory.
    writeFileSync(
      join(options.dir, '404.html'),
      String(index.source).replace(
        '<head>',
        '<head>\n    <meta name="robots" content="noindex" />',
      ),
    );
  },
};

const escapeHtml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const TITLE = /<title>[^<]*<\/title>/u;

// Replaces the value of the first `attribute="…"` after `tag`.
const setAttribute = (html, [tag, attribute], value) => {
  const start = html.indexOf(`${tag} ${attribute}="`);
  if (start === -1) return html;
  const valueStart = start + tag.length + attribute.length + 3;
  const valueEnd = html.indexOf('"', valueStart);
  return `${html.slice(0, valueStart)}${escapeHtml(value)}${html.slice(valueEnd)}`;
};

// The built index.html with a page's own title, description and address.
const withPageMeta = (html, { description, title, url }) => {
  let page = html.replace(TITLE, () => `<title>${escapeHtml(title)}</title>`);
  for (const [selector, value] of [
    ['<meta name="description"', description],
    ['<meta property="og:description"', description],
    ['<meta name="twitter:description"', description],
    ['<meta property="og:title"', title],
    ['<meta name="twitter:title"', title],
    ['<meta property="og:image:alt"', title],
    ['<meta property="og:url"', url],
  ]) {
    page = setAttribute(page, [selector, 'content'], value);
  }
  return setAttribute(page, ['<link rel="canonical"', 'href'], url);
};

// One crawlable page per preset (/iksa/ and so on), each with its own
// Macedonian title, description and canonical URL, plus the sitemap.
const presetPages = {
  apply: 'build',
  name: 'preset-pages',
  writeBundle: (options, bundle) => {
    const index = bundle['index.html'];
    if (index?.type !== 'asset' || !options.dir) return;
    const html = String(index.source);
    for (const id of PRESET_PAGE_IDS) {
      const directory = join(options.dir, id);
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- Vite's own output directory.
      mkdirSync(directory, { recursive: true });
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- Vite's own output directory.
      writeFileSync(
        join(directory, 'index.html'),
        withPageMeta(html, pageMeta(id, translations.mk)),
      );
    }
    const urls = [null, ...PRESET_PAGE_IDS].map(
      (id) =>
        `  <url>\n    <loc>${CANONICAL_URL}${presetPagePath(id)}</loc>\n  </url>`,
    );
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Vite's own output directory.
    writeFileSync(
      join(options.dir, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    );
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Vite's own output directory.
    writeFileSync(
      join(options.dir, 'payments.json'),
      `${JSON.stringify(paymentsIndex())}\n`,
    );
  },
};

export default function createConfig() {
  return {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'posthog',
                test: posthogModulePattern,
              },
            ],
          },
        },
      },
    },
    define: {
      __APP_REVISION__: JSON.stringify(buildRevision()),
    },
    plugins: [react(), tailwindcss(), notFoundPage, presetPages],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('src', import.meta.url)),
      },
    },
    test: {
      include: ['src/**/*.test.ts'],
    },
  };
}
