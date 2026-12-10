# FINKI Hub conventions (from sibling repos, Dec 2026)

These were read from `finki-hub/timetables-listing` (`web/`, React), `finki-hub/homepage` (React), `finki-hub/courses-listing` (SolidJS, the most complete test setup) and `finki-hub/.github` (shared workflows and community files). Clone them read-only for exact file contents, and copy their structure, not their features.

## Stack (React variant, as in timetables-listing/web and homepage)

- React 19, Vite 8 (rolldown), TypeScript ~6 in strict mode, using the sibling tsconfig flags (`noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, `exactOptionalPropertyTypes: false`, `verbatimModuleSyntax`, `jsx: react-jsx`, `types: ["node", "vite/client"]`, `@/*` → `./src/*`).
- Tailwind CSS 4 through `@tailwindcss/vite`, plus `tw-animate-css`.
- shadcn-style components on Radix primitives in `src/components/ui/` (button, card, input, select, …), `class-variance-authority`, `clsx` + `tailwind-merge` (`cn` in `src/lib/utils.ts`), and `lucide-react` icons.
- ESLint 10 with `eslint-config-imperium`: `[{ ignores: ['dist'] }, ...base, browser, react, typescript, prettier, perfectionist]`. Formatting is done by `eslint --fix`, so there is no separate Prettier step.
- Tests: Vitest (`vitest run`) for units; Playwright + `@axe-core/playwright` for e2e and accessibility (the courses-listing pattern: `desktop` and `phone` (Pixel 7) projects; `webServer` = build + `vite preview`; `E2E_PORT` override).
- Optional analytics: `posthog-js`, loaded lazily in its own chunk (a rolldown `codeSplitting` group), enabled only when `VITE_POSTHOG_KEY` is set (`VITE_POSTHOG_HOST` defaults to `https://eu.i.posthog.com`). Events pass through an allowlist sanitiser (see timetables `web/src/lib/analytics.ts`).

## package.json

`name: finki-hub-<repo>`, `private: true`, `type: module`, `license: MIT`, `version: 0.0.0`. Scripts: `build: tsc -b && vite build`, `check: tsc --noEmit`, `dev: vite`, `format: eslint . --fix`, `lint: eslint . --cache`, `preview: vite preview`, `test: vitest run`, `test:e2e: playwright test`. Commit `package-lock.json`: the shared CI installs in locked mode.

## Look and feel

- `index.html`: `<html lang="mk">`; title `ФИНКИ Хаб / <Име>`; description, Open Graph and Twitter meta; canonical URL; favicons and manifest; JSON-LD `WebSite` whose publisher is `{"@type":"Organization","@id":"https://finki-hub.com/#organization","name":"ФИНКИ Хаб","url":"https://finki-hub.com/"}`; the Inter font from Google Fonts.
- Theme: a pre-paint inline script sets `document.documentElement.dataset.kbTheme` from `localStorage['theme']` (`light`/`dark`) or `prefers-color-scheme`. Tailwind dark variant: `@custom-variant dark ([data-kb-theme="dark"] &);`. There is a ThemeToggle icon button.
- Tokens: HSL CSS variables in `src/index.css` (copy timetables' file). Primary/accent green is `142 72% 29%` light and `142 70% 45%` dark; `--radius: 0.75rem`; container capped at 1280px with 0.75rem/1.5rem gutters.
- Header: a link to `https://finki-hub.com` (logo + "ФИНКИ Хаб / <Име>"), a GitHub repo link and the theme toggle. The header is `print:hidden`.
- Copy style (from courses-listing DESIGN.md): sentence-case labels; each page opens with a title and one line on what it is for; controls look like controls; no decorative animation; respect reduced motion.
- Footer disclaimer, matching the org profile: an independent student initiative, not affiliated with or endorsed by FINKI/UKIM. Data may be inaccurate, so verify before paying.

## public/

`_headers` (`X-Robots-Tag: noindex` for `https://:project.pages.dev/*`, `https://:version.:project.pages.dev/*` and the Macedonian alias host), `robots.txt` with a Sitemap line, `sitemap.xml`, `site.webmanifest` (`name: "ФИНКИ Хаб / <Име>"`, `lang: "mk"`, `theme_color`/`background_color: "#0a0a0a"`, any and maskable icons), favicons, `logo.png` and `og-image.png` (copy from a sibling, and ask the maintainer for app-specific ones).

## vite.config

The React plugin, the Tailwind plugin and a `notFoundPage` build plugin that writes `404.html` (index.html with `<meta name="robots" content="noindex">`), because Cloudflare Pages serves `404.html` for unknown paths. Also: the posthog code-splitting group; `define: { __APP_REVISION__: JSON.stringify(<GITHUB_SHA if it is a 40-char hex string, else null>) }` (declare the global in eslint `languageOptions.globals`); and the `@` alias.

## Repo files

- `.editorconfig`: 2 spaces, LF, UTF-8, trim trailing whitespace, final newline.
- `.gitattributes`: `* text=auto eol=lf`.
- `.gitignore`: the standard Node one used by siblings.
- `.dockerignore`, `.env.example` (the two PostHog vars, empty key).
- `.sonarcloud.properties`: `sonar.organization=finki-hub`, `sonar.projectKey=finki-hub-<repo>`, `sonar.sources=.`.
- `.vscode/settings.json`: `{"sonarlint.connectedMode.project": {"connectionId": "finki-hub", "projectKey": "finki-hub-<repo>"}}`.
- `LICENSE`: MIT.
- `README.md`: `# FINKI Hub / <Name>`, a one-line summary, Features, Getting Started (`npm install`, `npm run dev`), testing commands, a data-sources section and `## License` ("This project is licensed under the terms of the MIT license.").

## Docker (optional self-hosting, as every sibling has)

- `Dockerfile`: `node:26-alpine` build stage (`npm ci --ignore-scripts`, `npm run build`) → `nginxinc/nginx-unprivileged:alpine`, with `nginx.conf` copied to `/etc/nginx/conf.d/default.conf`, `dist` copied to `/usr/share/nginx/html`, `USER 101`, `EXPOSE 8080`.
- `nginx.conf`: listen 8080, gzip, `/assets/` immutable for 1 year, other static files revalidated, SPA fallback, and security headers. Copy courses-listing's file verbatim.
- `compose.yaml` (`name: finki-hub-<repo>-dev`, builds locally, `8080:8080`) and `compose.prod.yaml` (`image: ghcr.io/finki-hub/<repo>:latest`).

## CI (.github/workflows, calling finki-hub/.github reusable workflows)

```yaml
# lint.yaml: on push to main, PRs, workflow_dispatch; permissions contents: read
jobs:
  tsc:    { uses: finki-hub/.github/.github/workflows/tsc.yaml@main, secrets: inherit }
  eslint: { uses: finki-hub/.github/.github/workflows/eslint.yaml@main, secrets: inherit }
# test.yaml
jobs:
  test:   { uses: finki-hub/.github/.github/workflows/vitest.yaml@main }
# e2e: copy the inline Playwright job from courses-listing/.github/workflows/lint.yaml
# deploy.yaml: on push to main and workflow_dispatch
jobs:
  deploy:
    uses: finki-hub/.github/.github/workflows/cloudflare-pages.yaml@main
    with: { project-name: finki-hub-<repo>, directory: dist }
    secrets: inherit
# docker.yaml: permissions contents: read, packages: write
jobs:
  docker: { uses: finki-hub/.github/.github/workflows/docker.yaml@main, secrets: inherit }
# dependabot.yaml (auto-merge): permissions contents: write, pull-requests: write
jobs:
  dependabot: { uses: finki-hub/.github/.github/workflows/dependabot.yaml@main, secrets: inherit }
```

Plus `.github/dependabot.yaml` (npm, `directory: "/"`, daily). The Cloudflare Pages workflow injects `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` from repo or org **variables** on the default branch only. It needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.

## Registering the app on finki-hub.com (separate PR to finki-hub/homepage)

The homepage "Платформи" section is driven by `t.platforms.items` in `src/lib/i18n.ts` (en + mk) and `src/lib/locales/{sq,tr}.ts`, with one icon per item in `platformIcons` in `src/components/Platforms.tsx`. The grid's `xl:col-start` tweaks are tuned for 7 items, so re-balance them when adding an 8th.
